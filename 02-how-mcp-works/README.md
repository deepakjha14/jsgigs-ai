# How MCP really works

A complete MCP server in one file, with no MCP library. You send it messages by hand and read the replies, so you can see what normally stays hidden.

It has one tool, which checks an npm package before you install it.

## Run it

You need Node 22.18 or newer. There is nothing to install.

```bash
cd 02-how-mcp-works
node send.ts messages/1-discover.json
```

The message files are spread out so you can read them. `send.ts` turns each one into a single line, sends it to the server, and prints the reply.

| Message | What it asks | What comes back |
|---|---|---|
| `1-discover` | What do you support? | The version and features |
| `2-list` | Which tools do you have? | Name, description and input |
| `3-call` | Check the package `request` | It is deprecated |
| `4-no-meta` | A request without its label | Protocol error `-32602` |
| `5-old-version` | A version we don't support | Protocol error `-32022` |
| `6-unknown-tool` | A tool that doesn't exist | Protocol error `-32602` |
| `7-bad-input` | A bad package name | A normal result with `isError: true` |

`npm test` sends all seven and checks the replies.

## Who does what

![You ask a question, Claude Code decides to ask, your server runs the function, npm has the facts](images/parts.png)

- **Host:** the AI app you use.
- **Client:** the part inside the host that talks to one server.
- **Server:** your program.
- **Model:** decides what to ask for. It never touches your server.

## Two layers

![The data layer sits inside the transport layer](images/layers.png)

- **Transport:** how a message travels. On your computer that is stdio, one message per line. Online it is HTTP.
- **Data:** what the message says.

## Two kinds of error

| | Protocol error | Tool error |
|---|---|---|
| Meaning | The request was wrong | The request was fine, but the work failed |
| Shape | `error` with a code | A `result` with `isError: true` |
| Written for | Mostly the developer | The model, so it can fix the input and try again |

## Why a correct server can fail

This one fails:

```bash
npx @modelcontextprotocol/inspector --cli node src/raw-server.ts --method tools/list
```

This one works:

```bash
npx @modelcontextprotocol/inspector --cli --protocol-era modern node src/raw-server.ts --method tools/list
```

![Legacy MCP starts with a handshake. Modern MCP puts the version on every request](images/eras.png)

This server speaks only the modern version of MCP, 2026-07-28. When we tested in December 2026, the Inspector started in the older style unless told otherwise. For real work use the [official SDK](https://ts.sdk.modelcontextprotocol.io/), which can speak both. [Lesson 01](../01-mcp-server/README.md) does.

## Try it yourself

1. Write a message that checks a package you use.
2. Remove `console.error` and use `console.log` instead. What does the app now receive?
3. Build the server from the two specs in [PROMPT.md](PROMPT.md).
4. Check a server of your own with the [check-mcp-server skill](../.claude/skills/check-mcp-server/SKILL.md).

[Official specification](https://modelcontextprotocol.io/specification/2026-07-28)
