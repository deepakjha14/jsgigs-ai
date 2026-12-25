# Build it with a prompt

Make an empty folder and copy the `messages` folder from this lesson into it. Open it in an AI coding tool, then give it these two specs, one at a time. Check the first before you send the second.

Your result won't match [raw-server.ts](src/raw-server.ts) line for line, but it should pass the same checks.

## Spec 1

````text
# Spec 1: A server that answers one question

## Goal
Build the smallest useful MCP server, by hand, so we can see how the protocol works.

## Rules
- TypeScript in `src/raw-server.ts`, run directly with `node`. Node 22.18 or newer, no build step.
- No packages. Do not use the MCP SDK.
- Follow the MCP specification, version 2026-07-28, over stdio.
- Read one JSON-RPC message per line from standard input. Write one reply per line to standard output.
- Write logs with `console.error` only. Nothing except MCP messages may go to standard output.

## Behaviour
- Answer `server/discover`. Support version `2026-07-28` and the `tools` capability. The answer may be cached by anyone for one hour.
- The server is called `package-check`, version `1.0.0`. Name it in every result.
- Every result has a `resultType` of `complete`.
- Any other method gets error `-32601`.
- Do not check `_meta` or the version yet. That comes in the next spec.
- A message with no `id` is a notification. Never answer it.
- Broken JSON gets error `-32700`, and the server keeps running.

## Done when
`node send.ts messages/1-discover.json` prints a reply with the same `id` as the request. `send.ts` is already there. Do not change it.

Keep the code short and readable. Do not add anything this spec does not ask for. Keep reading and writing messages separate from deciding the answer.
````

## Spec 2

````text
# Spec 2: Add a tool

## Goal
Add one tool to `src/raw-server.ts`, called `check-package`. It helps someone decide whether to install an npm package.

## The tool
- Input: `name`, a required string, the npm package name.
- Get the data from `https://registry.npmjs.org/<name>/latest`.
- Return text in exactly this format:
  ```
  zod 4.6.7
  Licence: MIT
  Dependencies: 0
  Deprecated: no
  ```
  If the package is deprecated, replace `no` with npm's own message.
- Write the description for an AI model that knows nothing about our code. Say what the tool returns and when to use it.

## The protocol
- Answer `tools/list` and `tools/call`. The tool list may be cached by anyone for one hour.
- Every request must carry `io.modelcontextprotocol/protocolVersion` and `io.modelcontextprotocol/clientCapabilities` in `params._meta`. If either is missing, return error `-32602`. Check this before anything else.
- If the version is not `2026-07-28`, return error `-32022`, with `data` holding `supported` and `requested`.

## Two kinds of error
- An unknown tool is a protocol error: `-32602`.
- A missing or bad package name, or a failure from npm, is a tool error: a normal result with `isError: true`, and a sentence that tells the model how to fix it.
- Check the name before using it in the URL. Allow lowercase npm names, with or without a scope, such as `zod` and `@angular/core`. A name like `../evil` must never reach npm.

## Done when
- `messages/3-call.json` reports that `request` is deprecated.
- `messages/4` to `messages/7` each return the right kind of error.

Still no packages, and nothing extra.
````

## Read the code before you trust it

- The package name is checked **before** it goes into the web address.
- Every reply takes its `id` from the request.
- Logs use `console.error`, never `console.log`.
- The server remembers nothing between requests.
