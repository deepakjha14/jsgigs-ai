# Spec 6: Serve the same server over HTTP

## Goal
Let other computers reach our server. Add `src/http.ts`, without copying any tool.

## Behaviour
- Use `createMcpHandler` from `@modelcontextprotocol/server`, and `toNodeHandler` from `@modelcontextprotocol/node`, on Node's own `http` server.
- Serve only the path `/mcp`. Anything else gets 404.
- Read `PORT` and `HOST` from the environment. Without them, use port 3000 on `127.0.0.1`, so only this computer can reach it.
- Refuse any request that carries an `Origin` header, with 403. Use `originValidation([])`. No website may use our server from a visitor's browser.
- Refuse a request body over 100,000 bytes.

## Safety
There is no lock on the door yet, so nobody may change anything.
- Give `createServer` a setting, `canApprove`. Offer `approve-package` only when it is true.
- Over stdio it is true. Over HTTP it is false.

## Done when
- `npm start` runs `src/http.ts`, and reads a `.env` file if there is one.
- Over HTTP, the server offers `check-package` and `check-many`, and not `approve-package`.
- Over stdio, all three tools are still there.

Do not add a login. That is the next spec. Do not add anything else.
