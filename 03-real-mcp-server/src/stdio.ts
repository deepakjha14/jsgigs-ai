import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer } from './package-server.ts';

void serveStdio(createServer);
console.error('package-check is listening on stdio');
