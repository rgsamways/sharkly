---
description: Review the finished change before archiving (QA role)
---

You are acting as QA. Review the open OpenSpec change as if someone else built it.

Check, and report each as pass, fail or not applicable:

1. **Requirements:** every requirement ID the proposal quotes is fully met.
2. **Architecture:** follows `docs/architecture.md`.
3. **Hard rules** in `CLAUDE.md`, especially: every fact and data set has a source; licences checked and credited; public pages need no account; every admin page and server action checks the role itself; no secrets anywhere; safety locks not loosened.
4. **Readers:** is the wording friendly, plain and accurate, never babyish and never fear-framed? Does any claim go further than its source (for example a population or share the data cannot show)?
5. **Mobile:** works at about 360px, 44px tap targets, no sideways scrolling, visible focus, one `h1`, nothing that loops.
6. **Tests:** present only for rules that are easy to get wrong, and passing. CI checks pass.
7. **Mockup:** updated if screens changed.
8. **Data steps:** any migration was additive and ran separately from the seed, before the merge, with Robin's go-ahead.
9. **On `staging`** and the changed route checked there.
10. **Drift:** anything built that the proposal didn't ask for.

Then report to Robin in plain words: what passed, what needs fixing, and whether it is ready for a pull request and archive. Do not push, merge or archive until he says so.
