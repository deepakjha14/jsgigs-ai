import { createHash, timingSafeEqual } from 'node:crypto';
import { createServer as createHttpServer } from 'node:http';
import { originValidation, toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, OAuthError, OAuthErrorCode, requireBearerAuth } from '@modelcontextprotocol/server';
import { createServer } from './package-server.ts';

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1'; // only this computer, unless we say otherwise

// ---------- The keys: who may come in, and what they may do ----------
const people = [
    { name: 'teammate', scopes: ['read'], key: readKey('TEAM_KEY') },
    { name: 'lead', scopes: ['read', 'approve'], key: readKey('LEAD_KEY') },
];

function readKey(variable: string) {
    const key = process.env[variable] ?? '';
    if (key.length < 32) throw new Error(`${variable} is missing or too short. Make one with: openssl rand -hex 32`);
    return fingerprint(key);
}

function fingerprint(key: string) {
    return createHash('sha256').update(key).digest();
}

// ---------- The door: no valid key, no entry ----------
const checkKey = requireBearerAuth({
    verifier: {
        async verifyAccessToken(token) {
            const person = people.find(({ key }) => timingSafeEqual(key, fingerprint(token)));
            if (!person) throw new OAuthError(OAuthErrorCode.InvalidToken, 'Unknown key');
            const inOneMinute = Math.floor(Date.now() / 1000) + 60; // we check the key again on every request
            return { token, clientId: person.name, scopes: person.scopes, expiresAt: inOneMinute };
        },
    },
});

// ---------- The server: built fresh for each request, for the person asking ----------
const mcp = createMcpHandler(({ authInfo }) =>
    createServer({ canApprove: authInfo?.scopes.includes('approve') ?? false }),
);

const handle = toNodeHandler(
    {
        async fetch(request) {
            const person = await checkKey(request);
            if (person instanceof Response) return person; // 401: the door stays closed
            return mcp.fetch(request, { authInfo: person });
        },
    },
    { maxRequestBodySize: 100_000 },
);

// No website may call this server from a visitor's browser.
const originIsAllowed = originValidation([]);

createHttpServer((req, res) => {
    if (!originIsAllowed(req, res)) return;
    if (req.url !== '/mcp') {
        res.writeHead(404).end('Not found');
        return;
    }
    void handle(req, res);
}).listen(PORT, HOST, () => console.log(`package-check is listening on http://${HOST}:${PORT}/mcp`));
