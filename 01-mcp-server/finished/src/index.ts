import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';

const packageName = z
    .string()
    .regex(/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/)
    .describe('npm package name, e.g. @angular/core');

const text = (value: string, isError = false) => ({
    content: [{ type: 'text' as const, text: value }],
    isError,
});

function createServer() {
    const server = new McpServer({ name: 'npm-info', version: '1.0.0' });

    server.registerTool(
        'latest-version',
        {
            description: 'Get the latest published version of an npm package',
            inputSchema: z.object({ name: packageName }),
        },
        async ({ name }) => {
            const res = await fetch(`https://registry.npmjs.org/${name}/latest`);
            if (!res.ok) return text(`npm returned ${res.status} for ${name}`, true);
            const pkg = (await res.json()) as { version: string };
            return text(`${name} ${pkg.version}`);
        },
    );

    server.registerTool(
        'weekly-downloads',
        {
            description: 'Get last week\'s npm download count for a package',
            inputSchema: z.object({ name: packageName }),
        },
        async ({ name }) => {
            const res = await fetch(`https://api.npmjs.org/downloads/point/last-week/${name}`);
            if (!res.ok) return text(`npm returned ${res.status} for ${name}`, true);
            const { downloads } = (await res.json()) as { downloads: number };
            return text(`${name}: ${downloads.toLocaleString('en-US')} downloads last week`);
        },
    );

    return server;
}

void serveStdio(createServer);
console.error('npm-info MCP server running on stdio');
