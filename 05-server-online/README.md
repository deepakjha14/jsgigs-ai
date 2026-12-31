# Put your MCP server online, with two keys

Lesson 04's server ran on one computer. This one runs on the internet, and decides who may use it.

| Key | Tools |
|---|---|
| None, or a wrong one | Refused, with status 401 |
| `TEAM_KEY` | `check-package`, `check-many` |
| `LEAD_KEY` | The same two, plus `approve-package` |

## Run it on your computer

You need Node 22.18 or newer, and an internet connection.

```bash
npm install
cp .env.example .env
```

Make two keys with `openssl rand -hex 32` (run it twice), and paste them into `.env`. Then:

```bash
npm test
npm start
```

In a second terminal, start Claude Code with your keys loaded:

```bash
set -a && source .env && set +a && claude
```

Accept both servers, and ask: `Which tools do you have from as-teammate, and which from as-lead?`

## Put it online

Any host that runs Node will do. On [Render](https://render.com), which has a free plan:

1. Click **New**, then **Web Service**, then **Public Git Repository**. Use `https://github.com/deepakjha14/jsgigs-ai`.
2. Root directory: `05-server-online`. Build command: `npm install`. Start command: `npm start`.
3. Add three environment variables: `HOST` with the value `0.0.0.0`, `TEAM_KEY` and `LEAD_KEY`.
4. When it's live, your server's address is `https://your-name.onrender.com/mcp`. Add it to `.env` as `PACKAGE_CHECK_URL`, and start Claude Code again.

A free service sleeps after 15 minutes without visitors, and takes about a minute to wake up.

## Good to know

- **Never commit a key.** `.env` is in `.gitignore`, and `.mcp.json` holds only the names of the keys.
- **Lost a key?** Replace it in your host's settings and restart. The old one stops working at once.
- **The approved list is a file.** Many hosts, Render's free plan included, throw away file changes when they restart. Use a database for real work.
- **Two shared keys suit a small team.** They tell you the role, not the person. For the public, use a sign-in service with OAuth, which is what the MCP specification describes. Some apps accept only that.
- **There is no limit on how often someone may call it.** Add one before you share it widely.

## Build it yourself

Start from the code in lesson 04. Copy in the two files from `specs/`, then ask your AI coding tool for one at a time:

1. `Carry out specs/6-go-online.md`
2. `Carry out specs/7-two-keys.md`
