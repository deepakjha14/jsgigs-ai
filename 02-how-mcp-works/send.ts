// Sends one message file to the server and prints the reply.
// The files are spread out so you can read them. Over stdio, each message must be one line.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const message = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const { stdout } = spawnSync('node', ['src/raw-server.ts'], {
    input: JSON.stringify(message) + '\n',
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'inherit'],
});
console.log(JSON.stringify(JSON.parse(stdout), null, 2));
