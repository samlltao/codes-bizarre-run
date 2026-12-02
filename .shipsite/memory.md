# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-02 · Maker chose build: Fix the metadata generation used by Contact, Privacy, and Terms so each initial HTML head has exactly one absolute, self-referencing HTTPS canonical. Inspect wh — why: The approved copy defines absolute canonicals for all three support pages, but QA reports path-only values on the served pages. The PRD lists no production domain, so site.example in the approved copy is a fixture, not a production host. Th (from run_3719105c-fd7-infra-qa)
- 2026-12-01 · Maker chose build: Patch the actual / lookup form and dataset. Attach data-jtbd-action="primary" to the visible Find code submit button used by visitors and expose actual lookup s — why: The approved lookup and design already require a client-side query, dated per-code evidence, and separate reports when sources disagree. The recorded CodeLookup renders data-tool-primary without the JTBD action hook and puts its success/cou (from run_156f58e8-4d1-infra-qa)
- 2026-12-01 · Show each disputed reward or availability report within the same lookup row, with its source named and linked and the overall status marked Unconfirmed. — why: The A Bizarre Run Wiki and Beebom give different rewards for 350KLIKES, and a player needs both reports before deciding whether to redeem it. (from run_156f58e8-4d1-infra-qa)

## Open issues
- 2026-12-01 · Align the desktop sections below the lookup to the shared page frame, with a consistent reading width for prose. — why: At 1,440 px, the hero and lookup already share a left edge and the tool spans about 1,136 px. The left edge shifts across the sections below the tool. (from run_156f58e8-4d1-infra-qa)

## Lessons
- 2026-12-01 · A contact message counts as delivered only when the owner’s inbox can read the stored record. — why: The contact form showed success after saving in an older format, while the owner’s inbox could not find the message. (from run_156f58e8-4d1-infra-qa)
