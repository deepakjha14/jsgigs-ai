import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const FILE = 'approved-packages.txt';
const original = readFileSync(FILE, 'utf8');
const TEAM_KEY = randomBytes(32).toString('hex');
const LEAD_KEY = randomBytes(32).toString('hex');
const env = { ...process.env, HOST: '127.0.0.1', PORT: '3999', TEAM_KEY, LEAD_KEY };
const url = 'http://127.0.0.1:3999/mcp';

const said = (result: any) => result.content[0].text as string;
const approved = () => readFileSync(FILE, 'utf8').split('\n');
const tools = async (client: Client) => (await client.listTools()).tools.map((tool) => tool.name);

// Connect the way an AI app would. `tick` is what the person answers when the server asks.
async function connect(key: string | null, mode: 'auto' | 'legacy', tick = false) {
    const client = new Client(
        { name: 'test', version: '1.0.0' },
        { versionNegotiation: { mode }, capabilities: { elicitation: { form: {} } } },
    );
    client.setRequestHandler('elicitation/create', async () => ({ action: 'accept', content: { confirm: tick } }));
    await client.connect(
        key
            ? new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers: { Authorization: `Bearer ${key}` } } })
            : new StdioClientTransport({ command: 'node', args: ['src/stdio.ts'], stderr: 'ignore' }),
    );
    return client;
}

// It must refuse to start without proper keys
for (const bad of ['', 'secret']) {
    const run = spawnSync('node', ['src/http.ts'], { env: { ...env, LEAD_KEY: bad }, encoding: 'utf8', timeout: 10_000 });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /LEAD_KEY/);
}

const server = spawn('node', ['src/http.ts'], { env, stdio: 'ignore' });
try {
    // Wait until it answers
    for (let tries = 0; !(await fetch(url).catch(() => null)); tries++) {
        assert.ok(tries < 50, 'The server did not start');
        await new Promise((resolve) => setTimeout(resolve, 100));
    }

    // The door: no key and a wrong key get 401, a website gets 403
    const knock = async (headers: Record<string, string>, path = '') => (await fetch(url + path, { method: 'POST', headers, body: '{}' })).status;
    assert.equal(await knock({}), 401);
    assert.equal(await knock({ Authorization: `Bearer ${'0'.repeat(64)}` }), 401);
    assert.equal(await knock({ Authorization: `Bearer ${LEAD_KEY}`, Origin: 'https://evil.example' }), 403);
    assert.equal(await knock({ Authorization: `Bearer ${LEAD_KEY}` }, '/other'), 404);

    for (const mode of ['auto', 'legacy'] as const) {
        // The teammate: two tools, and no way to change the list
        const teammate = await connect(TEAM_KEY, mode);
        assert.deepEqual(await tools(teammate), ['check-package', 'check-many']);
        assert.match(said(await teammate.callTool({ name: 'check-package', arguments: { name: 'zod' } })), /Deprecated: no/);
        const sneaky: any = await teammate.callTool({ name: 'approve-package', arguments: { name: 'yup' } }).catch((error) => ({ error }));
        assert.ok(sneaky.error || sneaky.isError);
        assert.equal(readFileSync(FILE, 'utf8'), original);
        await teammate.close();

        // The lead: all three, and the change is real
        const lead = await connect(LEAD_KEY, mode);
        assert.deepEqual(await tools(lead), ['check-package', 'check-many', 'approve-package']);
        await lead.callTool({ name: 'approve-package', arguments: { name: 'yup' } });
        assert.ok(approved().includes('yup'));
        writeFileSync(FILE, original);

        // An unticked question still changes nothing, even for the lead
        await lead.callTool({ name: 'approve-package', arguments: { name: 'request' } }).catch(() => {});
        assert.equal(readFileSync(FILE, 'utf8'), original);
        await lead.close();
    }

    // The question from lesson 04 works over the internet too
    const lead = await connect(LEAD_KEY, 'auto', true);
    await lead.callTool({ name: 'approve-package', arguments: { name: 'request' } });
    assert.ok(approved().includes('request'));
    await lead.close();

    // On your own computer, nothing has changed
    const local = await connect(null, 'auto');
    assert.equal((await tools(local)).length, 3);
    await local.close();

    console.log('The door is locked, and each key opens the right tools.');
} finally {
    server.kill();
    writeFileSync(FILE, original);
}
