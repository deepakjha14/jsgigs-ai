import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

// Start the real server and talk to it the way an AI app would.
const client = new Client({ name: 'test', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: 'node', args: ['src/index.ts'] }));

async function call(tool: string, name: string) {
    const result = await client.callTool({ name: tool, arguments: { name } });
    const [first] = result.content;
    const text = first?.type === 'text' ? first.text : '';
    console.log(`${tool} ${name} -> ${text}`);
    return { text, isError: result.isError ?? false };
}

try {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name).sort(), ['latest-version', 'weekly-downloads']);

    const version = await call('latest-version', '@angular/core');
    assert.equal(version.isError, false);
    assert.match(version.text, /^@angular\/core \d+\.\d+\.\d+/);

    const downloads = await call('weekly-downloads', 'zod');
    assert.equal(downloads.isError, false);
    assert.match(downloads.text, /^zod: [\d,]+ downloads last week$/);

    const missing = await call('latest-version', 'this-package-does-not-exist-jsgigs');
    assert.equal(missing.isError, true);
    assert.match(missing.text, /404/);

    const invalid = await call('latest-version', '../evil');
    assert.equal(invalid.isError, true);
    assert.doesNotMatch(invalid.text, /npm returned/); // rejected before any request

    console.log('\nAll checks passed.');
} finally {
    await client.close();
}
