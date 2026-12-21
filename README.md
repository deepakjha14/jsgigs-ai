# JSgigs AI

Code, prompts and skills from the [JSgigs](https://www.youtube.com/@jsgigs4909) YouTube channel, where JavaScript developers learn to build with AI.

## Lessons

| Lesson | What you build | Prompt |
|---|---|---|
| [01: MCP server](01-mcp-server/README.md) | A server that gives an AI assistant live data from npm | [PROMPT.md](01-mcp-server/PROMPT.md) |

Each lesson has a `starter` folder to type along with, a `finished` folder to compare against, and a prompt that asks an AI coding tool to build the same thing.

You need Node 22.18 or newer. It runs TypeScript files directly, so there is no build step.

## Skills

A skill is a set of instructions that Claude Code follows for one kind of task.

| Skill | What it does |
|---|---|
| [add-mcp-tool](.claude/skills/add-mcp-tool/SKILL.md) | Adds a tool to a TypeScript MCP server, with a clear description, checked input and a test |

Skills load by themselves when you open this repository in Claude Code. To use one in all your projects, copy it to your own skills folder:

```bash
mkdir -p ~/.claude/skills && cp -R .claude/skills/add-mcp-tool ~/.claude/skills/
```

Then type `/add-mcp-tool` and describe the tool you want.

## Licence

[MIT](LICENSE). Use the code in your own projects, including commercial ones.
