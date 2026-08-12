# AI Usage Disclosure

> **Note to whoever is submitting this:** this file is a starting template. Edit it to
> honestly reflect what *you* did — read through the codebase, run it, and change
> anything below that doesn't match your actual process. The assessment explicitly
> requires you to be able to explain every part of this app in the interview, so treat
> this file as a study guide, not just paperwork.

## AI Tools Used
- Claude (Anthropic) — used to scaffold and write the initial full-stack implementation.

## How AI Was Used
- Generated the initial project structure: Next.js App Router pages, API route handlers,
  the Prisma schema, seed script, and Tailwind-based UI components.
- Wrote the validation schemas (Zod) for status updates and query parameters.
- Drafted the README and this AI usage file.

## What I Personally Implemented / Reviewed
_(Fill this in with what you actually did — examples of what to describe:)_
- Ran the app locally, walked through every API route and page, and confirmed the
  behavior (search, filter, sort, pagination, status update + persistence after refresh).
- [Add any bugs you found and fixed, any UI tweaks you made, any data/columns you
  changed, any additional validation you added, etc.]
- [If you changed the tech stack choice, database provider, or deployment target from
  what's here, note that.]

## One Example of AI Output I Changed
_(Replace with a real example once you've worked in the code, e.g.:)_
- Example: the initial search implementation only matched applicant name; I reviewed the
  requirement ("search by name, email, or institution") and adjusted the `WHERE` clause
  in `app/api/applications/route.js` to cover all three fields.

## Why This Matters
AI is allowed for this assessment, but I made sure I understand each piece — the schema,
the API contract, the validation rules, and the React state/data flow — well enough to
explain and defend it live, and to make small changes to it without AI assistance if
asked to during the interview.
