# Spec 2: The resource

## Goal
Share the list of packages our team has agreed to use.

## Behaviour
- Create `approved-packages.txt` in the main folder: `zod`, `rxjs` and `@angular/core`, one per line.
- Offer it as a resource called `approved-packages`, at `policy://approved-packages`, as plain text.
- Read the file every time, so a change shows up at once.
- Find the file from the location of the code, not from the folder we run in.

## Done when
`npx @modelcontextprotocol/inspector --cli node src/stdio.ts --method resources/read --uri policy://approved-packages` returns the list, and the tool still works.

Do not add anything else.
