# Build an MCP server in TypeScript

You will build a small server that gives an AI assistant two tools: the latest version of an npm package, and its weekly downloads. It is about 50 lines and needs no API key.

## Run it

```bash
cd 01-mcp-server/finished
npm install
npm test
```

The test needs an internet connection, because it asks npm for real data.

To type along, do the same in `starter` and follow the TODO comments in `src/index.ts`. `npm test` fails until you finish both tools.

## Connect it

**Claude Code:** open the `finished` folder itself as your project, not the whole repository. The `.mcp.json` file there registers the server, and Claude Code asks you to approve it. Then ask:

- What is the latest version of @angular/core?
- Which is more popular, zod or yup?

**Cursor:** put the same JSON in `.cursor/mcp.json`.

**VS Code with Copilot:** use `.vscode/mcp.json`, name the outer key `servers` instead of `mcpServers`, and switch the chat to Agent mode.

## How it works

MCP stands for Model Context Protocol. It is a shared way to connect AI apps to your code, a bit like USB for AI. You write a function once, and any app that supports MCP can use it.

```mermaid
sequenceDiagram
    participant You
    participant App as AI app (host)
    participant Model
    participant Server as Your server
    participant npm
    App->>Server: Which tools do you have?
    Server-->>App: Names, descriptions, input formats
    You->>App: Latest version of @angular/core?
    App->>Model: Your question and the tool list
    Model-->>App: Please call latest-version
    App->>Server: Call latest-version
    Server->>npm: Fetch the package
    npm-->>Server: Package data
    Server-->>App: The version, as text
    App->>Model: The result
    Model-->>App: The answer
    App-->>You: The answer
```

**The model never runs your code.** It only asks. The app passes the request on, and your server does the work.

### A tool has four parts

1. **Name:** `latest-version`
2. **Description:** one sentence that tells the model what the tool does
3. **Input schema:** what the tool accepts
4. **Function:** your code

The model sees only the first three. It relies on the description to decide when the tool is useful, so write it with care.

### Check the input

A model can send wrong or strange input, like any user. The Zod schema rejects a name such as `../evil` before the function runs.

### Return readable errors

When npm refuses a request, the tool returns `isError: true` with a short message. The model can read it and try something else.

### Never use console.log here

This server talks to the app through standard output. A stray `console.log` lands in the middle of those messages and can break the connection. Use `console.error`.

## Older tutorials

This lesson uses version 2 of the official SDK, from July 2026.

| Version 1 | Version 2 |
|---|---|
| `@modelcontextprotocol/sdk` | `@modelcontextprotocol/server` and `@modelcontextprotocol/client` |
| `new StdioServerTransport()` and `server.connect(...)` | `serveStdio(createServer)` |
| `server.tool(...)` | `server.registerTool(...)` |

## Exercises

1. Add a tool that returns a package's licence.
2. Add a tool that lists the packages another package depends on.
3. Change a description to "Does stuff". Does the model still choose the right tool?

Stuck on the first one? Try the [add-mcp-tool skill](../.claude/skills/add-mcp-tool/SKILL.md).
