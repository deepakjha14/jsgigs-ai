# Spec 1: The tool

## Goal
Build an MCP server that checks an npm package before we install it.

## Rules
- TypeScript, run directly with `node`. No build step.
- Use `@modelcontextprotocol/server` version 2, and `zod`. Not the older `@modelcontextprotocol/sdk`. Install both.
- `package.json` has `"type": "module"`.
- `src/package-server.ts` exports `createServer`, which builds the server and registers everything.
- `src/stdio.ts` only starts it, with `serveStdio`.
- Never use `console.log`. Standard output belongs to MCP messages.

## Behaviour
- The server is called `package-check`. The tool is called `check-package`, and it is read-only.
- Input: `name`, a valid npm package name. Reject anything else, such as `../evil`, before calling npm.
- Look it up at `https://registry.npmjs.org/<name>/latest`, in its own function called `lookUp`. Give up after 10 seconds.
- Return exactly four lines:
  ```
  zod 4.6.7
  Licence: MIT
  Dependencies: 0
  Deprecated: no
  ```
  If it is deprecated, replace `no` with npm's own message.
- If npm has no such package, return an error that tells the model to check the spelling.
- Write the description for a model that cannot see our code.

## Done when
`npx @modelcontextprotocol/inspector --cli node src/stdio.ts --method tools/call --tool-name check-package --tool-arg name=request` says that `request` is deprecated.

Do not add anything else.
