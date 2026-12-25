# Spec 3: The prompt

## Goal
Give the whole team one good way to ask for a package review.

## Behaviour
- Add a prompt called `review-package`, with one input: the package `name`.
- It asks the model to look the package up with `check-package`, then say whether our team should use it, in three short points: licence, maintenance and risk. The model must use only what the tool returns, and say so if something is not known. It ends with a clear yes or no.

## Done when
`npx @modelcontextprotocol/inspector --cli node src/stdio.ts --method prompts/get --prompt-name review-package --prompt-args name=zod` returns the request, and the tool and the resource still work.

Do not add anything else.
