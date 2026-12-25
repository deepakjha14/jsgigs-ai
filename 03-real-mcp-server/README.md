# Build a real MCP server

Lesson 02 built a server by hand to show how MCP works. This one uses the official SDK, and offers all three things a server can share.

| | Example here | Who decides to use it |
|---|---|---|
| **Tool** | `check-package` looks a package up on npm | The model |
| **Resource** | `approved-packages` is your team's list | The app, or you |
| **Prompt** | `review-package` is a ready-made request | You |

## Run it

You need Node 22.18 or newer.

```bash
npm install
npm test
```

The test needs an internet connection, because it asks npm for real data.

To click through it yourself:

```bash
npx @modelcontextprotocol/inspector node src/stdio.ts
```

## Use it in Claude Code

Open this folder itself as your project. The `.mcp.json` file tells Claude Code how to start the server. Approve it, then ask:

> Use check-package to check request, zod and tslint. Which ones should we avoid?

## Build it yourself

Copy only the `specs` folder into an empty folder, open that in an AI coding tool, and ask for one spec at a time:

1. `Carry out specs/1-tool.md`
2. `Carry out specs/2-resource.md`
3. `Carry out specs/3-prompt.md`

Your code won't match ours line for line, but it should do the same job. Check each result before moving on.
