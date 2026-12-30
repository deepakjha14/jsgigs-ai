# Spec 4: Show progress on a slow job

## Goal
Add a tool, `check-many`, that checks a whole list of packages and shows how far it has got.

## Behaviour
- Input: `names`, a list of 1 to 30 package names. Read-only.
- Check them one at a time, using our existing lookup.
- After each package, send a progress notification: how many are done, the total, and the name just checked. Send it only if the app gave us a progress token.
- If the person cancels, stop.
- If npm fails for one package, note it and carry on with the rest.
- Return only the deprecated packages, with npm's message, and any that could not be checked. If there are none, say so.

## Done when
Checking `zod`, `request` and `rxjs` reports progress three times, and names only `request`.

Do not add anything else.
