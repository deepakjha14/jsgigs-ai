import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

// Start the real server and talk to it the way an AI app would.
const client = new Client({ name: 'test', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: 'node', args: ['src/stdio.ts'] }));

async function check(name: string) {
    const result: any = await client.callTool({ name: 'check-package', arguments: { name } });
    return { text: result.content[0].text as string, isError: result.isError ?? false };
}

try {
    const good = await check('request');
    assert.match(good.text, /^request [\d.]+\nLicence: .+\nDependencies: \d+\nDeprecated: request has been deprecated/);

    const missing = await check('this-package-does-not-exist-jsgigs');
    assert.ok(missing.isError);
    assert.match(missing.text, /Check the spelling/);

    const bad = await check('../evil');
    assert.ok(bad.isError);
    assert.doesNotMatch(bad.text, /npm (has|returned)/); // rejected before any request

    const resource: any = await client.readResource({ uri: 'policy://approved-packages' });
    assert.match(resource.contents[0].text, /zod/);

    const prompt: any = await client.getPrompt({ name: 'review-package', arguments: { name: 'zod' } });
    assert.match(prompt.messages[0].content.text, /check-package to look up "zod"/);

    console.log('Tool, resource and prompt all work.');
} finally {
    await client.close();
}
