# Build it with a prompt

Open an empty folder in an AI coding tool and paste this. The result will not match the `finished` folder line for line, but it should do the same job.

```text
Build a small MCP server in TypeScript called npm-info. It runs on my computer over stdio and has two tools:

1. latest-version: returns the latest published version of an npm package.
   Data: https://registry.npmjs.org/<name>/latest
2. weekly-downloads: returns last week's download count for an npm package.
   Data: https://api.npmjs.org/downloads/point/last-week/<name>

Setup
- Use version 2 of the official SDK: the package @modelcontextprotocol/server, not the older @modelcontextprotocol/sdk. Version 2 differs from most examples online, so read the installed package's types before you write code.
- Start the server with serveStdio from @modelcontextprotocol/server/stdio.
- Use zod for input. No other runtime packages. For development, add only @modelcontextprotocol/client, typescript and @types/node.
- Run the TypeScript file directly with Node (22.18 or newer). No build step, no tsx. Use tsc only to check types, with noEmit and "types": ["node"].
- Put the server in src/index.ts and keep it under 70 lines.

Rules
- Write each tool description for the model that will choose between the tools.
- Accept only lowercase npm package names, including scoped ones such as @angular/core. Check this in the zod schema, so a bad name is rejected before any request is made.
- If npm returns an error, return a short readable message with isError set to true.
- In the server, never use console.log, because stdio uses standard output for messages. The test script may use it.

Finish
- Add a .mcp.json file so Claude Code can start the server from this folder.
- Add a test script that starts the real server with @modelcontextprotocol/client, calls both tools, and checks a missing package and the invalid name ../evil.
- Make npm test run the type check and then that script. Run it and show me the output. It needs an internet connection.
```

Your tool may ask before it creates `.mcp.json`, because that file lets Claude Code start a program. If it is blocked, copy [the one from this lesson](finished/.mcp.json). Then open that folder itself in Claude Code, because the path inside the file is relative.

## Follow-up prompts

Use these one at a time, after the first result works.

```text
Add a tool called package-licence that returns a package's licence. Follow the pattern of the existing tools and extend the test.
```

```text
Stop waiting if npm takes longer than 5 seconds, and return a readable error instead. Test it without depending on npm being slow.
```

```text
Explain what happens, step by step, from the moment I ask a question until I see the answer. Point to the line of code for each step that happens in this project.
```

## Why this prompt works

- **It names the SDK version.** Many examples online use version 1, so a tool may write that by default.
- **It gives the exact data addresses,** so the tool has less to guess.
- **It asks for proof.** The test must run and show its output.
