# JSgigs AI

Code, prompts and skills from the [JSgigs](https://www.youtube.com/@jsgigs4909) YouTube channel, where JavaScript developers learn to build with AI.

## Lessons

| Lesson | What you build | Prompt |
|---|---|---|
| [01: MCP server](01-mcp-server/README.md) | A server that gives an AI assistant live data from npm | [PROMPT.md](01-mcp-server/PROMPT.md) |
| [02: How MCP really works](02-how-mcp-works/README.md) | A server with no MCP library, so you can read every message | [PROMPT.md](02-how-mcp-works/PROMPT.md) |
| [03: Build a real MCP server](03-real-mcp-server/README.md) | A server with a tool, a resource and a prompt, using the official SDK | [Three specs](03-real-mcp-server/specs) |
| [04: Add tools to your MCP server](04-progress-and-permission/README.md) | Two new tools: one shows live progress, one asks permission first | [Two specs](04-progress-and-permission/specs) |
| [05: Put your MCP server online](05-server-online/README.md) | The same server on the internet, with two keys that open different tools | [Two specs](05-server-online/specs) |

Each lesson has working code, and a prompt or short specs that ask an AI coding tool to build the same thing. Lesson 01 also has a `starter` folder to type along with.

You need Node 22.18 or newer. It runs TypeScript files directly, so there is no build step.

## Skills

A skill is a set of instructions that Claude Code follows for one kind of task.

| Skill | What it does |
|---|---|
| [add-mcp-tool](.claude/skills/add-mcp-tool/SKILL.md) | Adds a tool to a TypeScript MCP server, with a clear description, checked input and a test |
| [check-mcp-server](.claude/skills/check-mcp-server/SKILL.md) | Tests an MCP server, reads its code and reports what to fix |

Skills load by themselves when you open this repository in Claude Code. To use them in all your projects, copy them to your own skills folder:

```bash
mkdir -p ~/.claude/skills && cp -R .claude/skills/* ~/.claude/skills/
```

Then type `/add-mcp-tool` and describe the tool you want, or `/check-mcp-server` to test a server.

## Licence

[MIT](LICENSE). Use the code in your own projects, including commercial ones.
