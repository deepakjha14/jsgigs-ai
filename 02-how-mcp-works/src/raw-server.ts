import { createInterface } from 'node:readline';

const MODERN = '2026-07-28';
const META = 'io.modelcontextprotocol/';

const serverInfo = { name: 'package-check', version: '1.0.0' };
const capabilities = { tools: {} };

type Message = { id?: string | number; method: string; params?: any };

// ---------- The tool ----------

const checkPackage = {
    name: 'check-package',
    description:
        'Look up an npm package before installing it. Returns the latest version, licence, number of dependencies, and whether it is deprecated.',
    inputSchema: {
        type: 'object',
        properties: {
            name: { type: 'string', description: 'npm package name, e.g. @angular/core' },
        },
        required: ['name'],
    },
};

const VALID_NAME = /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

const text = (value: string, isError = false) => ({
    content: [{ type: 'text', text: value }],
    isError,
});

async function runCheckPackage(name: unknown) {
    if (typeof name !== 'string' || !VALID_NAME.test(name)) {
        return text('"name" must be a valid npm package name, e.g. zod or @angular/core', true);
    }
    const res = await fetch(`https://registry.npmjs.org/${name}/latest`);
    if (!res.ok) return text(`npm returned ${res.status} for ${name}`, true);

    const pkg: any = await res.json();
    return text(
        [
            `${pkg.name} ${pkg.version}`,
            `Licence: ${pkg.license ?? 'not stated'}`,
            `Dependencies: ${Object.keys(pkg.dependencies ?? {}).length}`,
            `Deprecated: ${pkg.deprecated || 'no'}`,
        ].join('\n'),
    );
}

// ---------- The protocol ----------

class RpcError extends Error {
    code: number;
    data?: unknown;
    constructor(code: number, message: string, data?: unknown) {
        super(message);
        this.code = code;
        this.data = data;
    }
}

function checkMeta(params: any) {
    const meta = params?._meta;
    const version = meta?.[META + 'protocolVersion'];
    if (!version || !meta[META + 'clientCapabilities']) {
        throw new RpcError(-32602, 'Missing protocolVersion or clientCapabilities in _meta');
    }
    if (version !== MODERN) {
        throw new RpcError(-32022, 'Unsupported protocol version', {
            supported: [MODERN],
            requested: version,
        });
    }
}

async function handle({ method, params }: Message): Promise<object> {
    checkMeta(params);

    switch (method) {
        case 'server/discover':
            return {
                supportedVersions: [MODERN],
                capabilities,
                ttlMs: 3600000,
                cacheScope: 'public',
            };
        case 'tools/list':
            return { tools: [checkPackage], ttlMs: 3600000, cacheScope: 'public' };
        case 'tools/call':
            if (params?.name !== checkPackage.name) {
                throw new RpcError(-32602, `Unknown tool: ${params?.name}`);
            }
            return runCheckPackage(params.arguments?.name);
        default:
            throw new RpcError(-32601, `Method not found: ${method}`);
    }
}

// ---------- The transport ----------

function send(message: object) {
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
}

async function receive(line: string) {
    let message: Message;
    try {
        message = JSON.parse(line);
    } catch {
        return send({ error: { code: -32700, message: 'Parse error' } });
    }
    if (message.id === undefined) return; // a notification: never answer it

    try {
        const result = await handle(message);
        send({
            id: message.id,
            result: { resultType: 'complete', ...result, _meta: { [META + 'serverInfo']: serverInfo } },
        });
    } catch (error) {
        const { code = -32603, message: reason, data } = error as RpcError;
        send({ id: message.id, error: { code, message: reason, data } });
    }
}

createInterface({ input: process.stdin }).on('line', receive);
console.error('package-check is listening on stdio');
