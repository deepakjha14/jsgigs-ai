import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer } from './package-server.ts';

// On your own computer, you are the only user, so you get every tool.
void serveStdio(() => createServer({ canApprove: true }));
console.error('package-check is listening on stdio');
