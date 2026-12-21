---
name: add-mcp-tool
description: Add a new tool to an existing TypeScript MCP server, with a clear description, validated input, readable errors and a test. Use when someone wants an MCP server to do something new, or asks to add, expose or register an MCP tool.
---

# Add an MCP tool

Add one tool to an MCP server that already exists. If there is no server yet, say so and stop.

## 1. Look first

- Read the server file, one existing tool, the test and `package.json`.
- Check which SDK is installed. `@modelcontextprotocol/server` is version 2. `@modelcontextprotocol/sdk` is version 1. Follow the one that is there. Do not upgrade it as part of this task.
- Reuse the project's helpers, input schemas and naming style. Copy the way an existing tool is registered.
- Run the existing tests before you change anything, so you know what already passes.
- If the tool reads from an API, call it for a few real items first, including old ones, and look at the raw fields. Don't write the code from memory.

## 2. Settle the tool

Work out these four things from the request and the code. Ask only if you can't tell what the tool should do.

- **Name:** short and specific, in the style of the existing tools.
- **Description:** say what it returns and, if another tool is similar, when to use this one. The model chooses a tool from this text and never sees the code.
- **Input:** as few fields as possible, each with a description.
- **Effect:** does it only read, or does it change something?

If it deletes, sends, pays or overwrites, tell the user before writing it, and wait for their answer.

## 3. Write it

- Validate input in the schema, so bad input is rejected before the function runs. Be strict with anything that ends up in a URL, file path, command or query.
- Return only what the model needs, not a whole API response.
- When something fails, return a short message with `isError: true`. Say what went wrong. Never include keys, tokens or stack traces.
- Handle missing data and older shapes of a field. If the request worked but there is nothing to report, say that as a normal result, not an error.
- Read secrets from environment variables. Never write one in the code.
- In a stdio server, never use `console.log`. Standard output carries the protocol. Use `console.error`.

## 4. Test it

Extend the project's test. If it checks the exact list of tools, add the new one; don't loosen the check. If there is no test, write a small script that starts the server with the MCP client. Cover:

- the new tool appears in the tool list
- one normal call
- one failure, such as a missing item
- one item with the field absent or in an older shape, if that can happen
- one invalid input, which must be rejected

Run the type check and the test. If you handled a case that you couldn't test, say which one. If something fails for another reason, such as no network, say so instead of claiming it passed.

## 5. Report

Update any README or package description that lists or counts the tools.

Tell the user the tool's name and description, what you tested with the real result, and one question they can ask their AI app to try it. Remind them to restart the server in that app.
