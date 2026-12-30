import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const FILE = 'approved-packages.txt';
const original = readFileSync(FILE, 'utf8');
type Answer = { action: 'accept' | 'decline' | 'cancel'; tick?: boolean };

// Start the real server and talk to it the way an AI app would.
// `answer` is what the person does when the server asks. Without it, the app cannot show questions at all.
async function connect(answer?: Answer, mode: 'auto' | 'legacy' = 'auto') {
    const questions: string[] = [];
    const client = new Client(
        { name: 'test', version: '1.0.0' },
        { versionNegotiation: { mode }, capabilities: answer ? { elicitation: { form: {} } } : {} },
    );
    if (answer) {
        client.setRequestHandler('elicitation/create', async (request) => {
            questions.push(request.params.message);
            return answer.action === 'accept'
                ? { action: 'accept', content: { confirm: answer.tick! } }
                : { action: answer.action };
        });
    }
    await client.connect(new StdioClientTransport({ command: 'node', args: ['src/stdio.ts'], stderr: 'ignore' }));
    return { client, questions };
}
const said = (result: any) => result.content[0].text as string;
const approved = () => readFileSync(FILE, 'utf8').split('\n');

try {
    for (const mode of ['auto', 'legacy'] as const) {
        // Progress: one update per package, and only the deprecated one in the answer
        const { client } = await connect(undefined, mode);
        const seen: string[] = [];
        const many = await client.callTool(
            { name: 'check-many', arguments: { names: ['zod', 'request', 'rxjs'] } },
            { onprogress: (p) => void seen.push(`${p.progress}/${p.total} ${p.message}`) },
        );
        assert.deepEqual(seen, ['1/3 Checked zod', '2/3 Checked request', '3/3 Checked rxjs']);
        assert.match(said(many), /^request /);
        assert.doesNotMatch(said(many), /zod|rxjs/);

        // An app that cannot ask must not get a silent yes
        const cannotAsk: any = await client.callTool({ name: 'approve-package', arguments: { name: 'request' } }).catch((error) => ({ error }));
        assert.ok(cannotAsk.error || cannotAsk.isError);
        assert.equal(readFileSync(FILE, 'utf8'), original);
        await client.close();

        // Permission: only "accept" with the box ticked changes the file
        for (const [answer, changes] of [
            [{ action: 'decline' }, false],
            [{ action: 'cancel' }, false],
            [{ action: 'accept', tick: false }, false],
            [{ action: 'accept', tick: true }, true],
        ] as [Answer, boolean][]) {
            writeFileSync(FILE, original);
            const { client, questions } = await connect(answer, mode);
            await client.callTool({ name: 'approve-package', arguments: { name: 'request' } });
            assert.equal(questions.length, 1);
            assert.match(questions[0], /deprecated/);
            assert.equal(approved().includes('request'), changes);
            await client.close();
        }

        // A healthy package is added without a question
        writeFileSync(FILE, original);
        const healthy = await connect({ action: 'cancel' }, mode);
        await healthy.client.callTool({ name: 'approve-package', arguments: { name: 'yup' } });
        assert.equal(healthy.questions.length, 0);
        assert.ok(approved().includes('yup'));
        await healthy.client.close();
        writeFileSync(FILE, original);
    }
    console.log('Progress and permission both work.');
} finally {
    writeFileSync(FILE, original);
}
