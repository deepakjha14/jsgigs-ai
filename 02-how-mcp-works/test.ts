// Sends each file in messages/ to the server, and checks the reply. It needs an internet connection.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function ask(file: string) {
    const message = JSON.parse(readFileSync(new URL(`messages/${file}.json`, import.meta.url), 'utf8'));
    const input = JSON.stringify(message) + '\n'; // stdio needs one message per line
    const server = new URL('src/raw-server.ts', import.meta.url).pathname;
    const reply = JSON.parse(spawnSync('node', [server], { input, encoding: 'utf8', timeout: 20000 }).stdout);
    assert.equal(reply.id, message.id, `${file}: the id must match`);
    return reply;
}

assert.deepEqual(ask('1-discover').result.supportedVersions, ['2026-07-28']);
assert.equal(ask('2-list').result.tools[0].name, 'check-package');
assert.match(ask('3-call').result.content[0].text, /Deprecated: request has been deprecated/);
assert.equal(ask('4-no-meta').error.code, -32602);
assert.equal(ask('5-old-version').error.code, -32022);
assert.equal(ask('6-unknown-tool').error.code, -32602);
assert.equal(ask('7-bad-input').result.isError, true);
console.log('All seven messages got the right reply.');
