# Spec 5: Ask before doing something doubtful

## Goal
Add a tool, `approve-package`, that adds a package to `approved-packages.txt`. This is our first tool that changes something, so it needs care.

## Behaviour
- Input: a package `name`. Mark it as not read-only, and safe to repeat.
- Look the package up first. If npm does not know it, change nothing.
- If the package is already on the list, say so and stop. Do not ask.
- If it is not deprecated, add it without asking.
- If it is deprecated, ask the user first. Show npm's message, and one yes-or-no field.
- Use the SDK's `inputRequired`. Do not use `elicitInput`, which belongs to the older protocol.
- Add the package only if the user accepts the form **and** ticks yes. If they decline, cancel, or leave it unticked, change nothing and say so. Never ask twice in one call.

## Done when
In the Inspector's web page, approving `request` shows a question. Declining leaves the file exactly as it was. Accepting adds one line.

Do not add anything else.
