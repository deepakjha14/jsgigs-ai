# Spec 7: Two keys, two sets of tools

## Goal
Nobody gets in without a key, and each key opens only what that person needs.

## The people
| Person | Key comes from | May do |
|---|---|---|
| teammate | `TEAM_KEY` | read |
| lead | `LEAD_KEY` | read, approve |

## Behaviour
- Read both keys from the environment. Never write a key in the code, in a log or in an error message.
- If a key is missing, or shorter than 32 characters, refuse to start and say which one.
- Check the key on every request, before our MCP code sees it. Use `requireBearerAuth` from `@modelcontextprotocol/server`. Its token needs an expiry time, so set it one minute ahead.
- Compare SHA-256 fingerprints with `timingSafeEqual`, not the keys themselves with `===`.
- No key, or a wrong key, gets 401.
- Offer `approve-package` only to a person who may approve. For anyone else, that tool does not exist.

## Also
- Make sure `.gitignore` has `.env`, and add an `.env.example` with empty values.

## Done when
- Without a key, a request gets 401.
- With the teammate's key, the server offers two tools. Calling `approve-package` anyway fails, and the file stays the same.
- With the lead's key, it offers three.

Do not add a login page, a database or anything else.
