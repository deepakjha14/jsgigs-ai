import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';

// TODO 1: describe the input. Accept only valid npm package names, such as zod or @angular/core.
// const packageName = z.string()...

// TODO 2: write a small helper that returns text in the shape MCP expects:
// { content: [{ type: 'text', text: '...' }], isError: false }

function createServer() {
    const server = new McpServer({ name: 'npm-info', version: '1.0.0' });

    // TODO 3: register 'latest-version'.
    // Data: https://registry.npmjs.org/<name>/latest

    // TODO 4: register 'weekly-downloads'.
    // Data: https://api.npmjs.org/downloads/point/last-week/<name>

    return server;
}

void serveStdio(createServer);
console.error('npm-info MCP server running on stdio');
