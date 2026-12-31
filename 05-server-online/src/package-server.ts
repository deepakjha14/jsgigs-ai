import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { acceptedContent, inputRequired, inputResponse, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

const APPROVED_FILE = fileURLToPath(new URL('../approved-packages.txt', import.meta.url));

const packageName = z
    .string()
    .max(214)
    .regex(/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/)
    .describe('npm package name, e.g. zod or @angular/core');

const text = (value: string, isError = false) => ({
    content: [{ type: 'text' as const, text: value }],
    isError,
});

// Ask npm about one package.
async function lookUp(name: string) {
    const res = await fetch(`https://registry.npmjs.org/${name}/latest`, {
        signal: AbortSignal.timeout(10_000),
    });
    if (res.status === 404) throw new Error(`npm has no package called ${name}. Check the spelling.`);
    if (!res.ok) throw new Error(`npm returned ${res.status} for ${name}. Try again shortly.`);
    const pkg: any = await res.json();
    return {
        id: `${pkg.name} ${pkg.version}`,
        licence: String(pkg.license ?? 'not stated'),
        dependencies: Object.keys(pkg.dependencies ?? {}).length,
        deprecated: pkg.deprecated ? String(pkg.deprecated) : null,
    };
}

// canApprove: may this person change our approved list?
export function createServer({ canApprove }: { canApprove: boolean }) {
    const server = new McpServer({ name: 'package-check', version: '4.0.0' });

    // ---------- Tool: the model decides ----------
    server.registerTool(
        'check-package',
        {
            description:
                'Look up an npm package before installing it. Returns the latest version, licence, number of dependencies, and whether it is deprecated.',
            inputSchema: z.object({ name: packageName }),
            annotations: { readOnlyHint: true },
        },
        async ({ name }) => {
            const pkg = await lookUp(name);
            return text(
                [
                    pkg.id,
                    `Licence: ${pkg.licence}`,
                    `Dependencies: ${pkg.dependencies}`,
                    `Deprecated: ${pkg.deprecated ?? 'no'}`,
                ].join('\n'),
            );
        },
    );

    // ---------- Resource: the app or the person attaches it ----------
    server.registerResource(
        'approved-packages',
        'policy://approved-packages',
        {
            title: 'Approved packages',
            description: 'The npm packages our team has agreed to use',
            mimeType: 'text/plain',
        },
        async (uri) => ({
            contents: [{ uri: uri.href, mimeType: 'text/plain', text: await readFile(APPROVED_FILE, 'utf8') }],
        }),
    );

    // ---------- Prompt: the person chooses it ----------
    server.registerPrompt(
        'review-package',
        {
            title: 'Review a package',
            description: 'Decide whether our team should use an npm package',
            argsSchema: z.object({ name: packageName }),
        },
        ({ name }) => ({
            messages: [
                {
                    role: 'user' as const,
                    content: {
                        type: 'text' as const,
                        text: `Use check-package to look up "${name}". Then tell me whether our team should use it, in three short points: licence, maintenance, and risk. Use only what the tool returns, and say so if something is not known. Finish with a clear yes or no.`,
                    },
                },
            ],
        }),
    );

    // ---------- Progress: tell the person how a slow job is going ----------
    server.registerTool(
        'check-many',
        {
            description: 'Check a list of up to 30 npm packages and return the deprecated ones.',
            inputSchema: z.object({ names: z.array(packageName).min(1).max(30) }),
            annotations: { readOnlyHint: true },
        },
        async ({ names }, ctx) => {
            const progressToken = ctx.mcpReq._meta?.progressToken;
            const lines: string[] = [];
            for (const [i, name] of names.entries()) {
                ctx.mcpReq.signal.throwIfAborted(); // stop if the person cancels
                try {
                    const pkg = await lookUp(name);
                    if (pkg.deprecated) lines.push(`${pkg.id}: ${pkg.deprecated}`);
                } catch (error) {
                    lines.push(`${name}: could not be checked. ${(error as Error).message}`);
                }
                if (progressToken !== undefined) {
                    await ctx.mcpReq.notify({
                        method: 'notifications/progress',
                        params: { progressToken, progress: i + 1, total: names.length, message: `Checked ${name}` },
                    });
                }
            }
            return text(lines.length ? lines.join('\n') : `None of the ${names.length} packages is deprecated.`);
        },
    );

    // ---------- Permission: only for people who may approve ----------
    if (canApprove) {
        const confirmation = z.object({ confirm: z.boolean().meta({ title: 'Approve it anyway' }) });

        server.registerTool(
            'approve-package',
            {
                description: 'Add an npm package to the approved list for our team. Asks the user first if it is deprecated.',
                inputSchema: z.object({ name: packageName }),
                annotations: { readOnlyHint: false, idempotentHint: true },
            },
            async ({ name }, ctx) => {
                const pkg = await lookUp(name);
                const list = (await readFile(APPROVED_FILE, 'utf8')).split('\n').filter(Boolean);
                if (list.includes(name)) return text(`${name} is already on the approved list.`);

                if (pkg.deprecated) {
                    const reply = inputResponse(ctx.mcpReq.inputResponses, 'confirm');
                    if (reply.kind === 'missing') {
                        return inputRequired({
                            inputRequests: {
                                confirm: inputRequired.elicit({
                                    message: `${name} is deprecated: ${pkg.deprecated}. Approve it anyway?`,
                                    requestedSchema: confirmation,
                                }),
                            },
                        });
                    }
                    const answer = acceptedContent(ctx.mcpReq.inputResponses, 'confirm', confirmation);
                    if (!answer?.confirm) return text(`The user chose not to approve ${name}. Nothing was changed.`);
                }

                await writeFile(APPROVED_FILE, [...list, name].join('\n') + '\n');
                return text(`Added ${name} to the approved list.`);
            },
        );
    }

    return server;
}
