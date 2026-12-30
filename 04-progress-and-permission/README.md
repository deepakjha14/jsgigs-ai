# Add tools to your MCP server: progress and permission

Lesson 03 built a server that answers. This one adds two tools that also speak up while they work.

| Tool | What it shows |
|---|---|
| `check-many` | Checks up to 30 packages, reports progress after each one, and can be cancelled |
| `approve-package` | Changes a file, and asks the person first if the package is deprecated |

## Run it

You need Node 22.18 or newer, and an internet connection.

```bash
npm install
npm test
```

To see the progress and the question, use the Inspector's web page:

```bash
npx @modelcontextprotocol/inspector node src/stdio.ts
```

Open **Tools**, then `check-many`, and paste:

```json
["zod","rxjs","express","react","vue","lodash","axios","request","typescript","vite","jest","eslint","tslint","prettier","chalk","commander","dotenv","uuid","moment","left-pad"]
```

Then run `approve-package` with `request`.

You can also try it in the Claude Code command line. Run `claude` in this folder, accept the `package-check` server, and ask: `Use approve-package to approve request.` The server's question appears in your terminal.

## Good to know

- **Not every app can show a question.** If it can't, the tool returns an error and changes nothing.
- **The question goes to the app, not the model.** An app could still answer without showing it, so treat this as a safety step, not as security.
- **`readOnlyHint` is only a hint.** Apps may use it to decide when to ask. It doesn't stop a tool from doing anything.
- **The function runs again from the top after the answer.** Don't change anything before you ask.

## Build it yourself

Start from the code in lesson 03. Copy in the two files from `specs/`, then ask your AI coding tool for one at a time:

1. `Carry out specs/4-progress.md`
2. `Carry out specs/5-ask-first.md`
