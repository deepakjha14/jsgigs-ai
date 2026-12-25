---
name: check-mcp-server
description: Check that an MCP server works and is easy for an AI model to use. Tests old and new protocol versions, both kinds of error, tool descriptions and unsafe input, then reports what to fix. Use when someone wants to test, review or debug an MCP server.
---

# Check an MCP server

Test the server, read its code, and report. Do not change the code unless the user asks.

## 1. Look first

- Find how the server starts: `.mcp.json`, `package.json` or the README. Note whether it uses stdio or HTTP.
- List its tools. Mark each one that writes, deletes, sends or pays. **Do not call those** until the user agrees.

## 2. Run it

Use the official Inspector. Replace `START` with the command that starts the server, such as `node src/index.ts`.

```bash
npx @modelcontextprotocol/inspector --cli START --method tools/list
npx @modelcontextprotocol/inspector --cli --protocol-era modern START --method tools/list
```

For HTTP, replace `START` with `--transport http --server-url URL`.

The first line tests the older style, with a handshake. The second tests version 2026-07-28. If only one works, say which apps may be affected: those that speak only the other style.

Then call one read-only tool twice: once with good input, once with bad input.

```bash
npx @modelcontextprotocol/inspector --cli START --method tools/call --tool-name NAME --tool-arg key=value
```

Do not pipe a file into a server built with the SDK. It may stop before it answers.

## 3. Read the code

- **Output:** a stdio server must write only MCP messages to standard output. Look for `console.log` used for logging.
- **Errors:** bad input or a failed lookup should be a normal result with `isError: true`, and a sentence that says how to fix it. An unknown tool should be a protocol error.
- **Input:** anything used in a URL, file path, command or query must be checked before it is used, not after.
- **Descriptions:** from the name and description alone, would you know when to use each tool, and when to use another one?
- **Secrets:** none in the code, the logs or the error messages.
- **Changes:** a tool that changes something important should ask the user in code, not rely on the model being careful.
- **HTTP:** it should check the `Origin` header, and need a login if anyone outside the computer can reach it.

## 4. Report

List problems with the most serious first. For each, give the file and line, what goes wrong, and the smallest fix. Keep what you ran apart from what you only read. Say what you did not test, including any tool you chose not to call.

If you found nothing, say so plainly.
