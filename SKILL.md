---
name: simplify-technical-english
description: Rewrite, author, and audit technical documentation against ASD-STE100 Simplified Technical English Issue 9, with approved published terminology evidence for project vocabulary outside the standard. Reject conversations and LLM-generated material as terminology authority. Use when a user asks for Simplified Technical English, STE, ASD-STE100, controlled technical English, an STE rewrite, an STE compliance review, or STE-compliant procedural, descriptive, or safety text. Do not use for ordinary plain-language editing unless the user requests STE or ASD-STE100.
---

# ASD-STE100 Simplified Technical English

Apply ASD-STE100 Issue 9 as a controlled-language standard. Preserve technical meaning while controlling vocabulary, grammar, sentence structure, and terminology.

## Use the authoritative standard

Read [references/issue-9-rule-map.md](references/issue-9-rule-map.md) before each rewrite or audit.

For strict vocabulary decisions, consult the official Issue 9 dictionary at:
`https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf`

Build a private local word index when repeated dictionary lookup is necessary:

```bash
node /absolute/path/to/simplify-technical-english/scripts/build_issue9_dictionary.mjs
```

Resolve the script path relative to this `SKILL.md`; do not assume the user's current directory is the skill directory. The script requires Node.js 18 or newer and npm. It does not require Python, Poppler, a browser, or native PDF-rendering packages. It downloads the official PDF to a writable local temporary cache, extracts the dictionary with a pinned PDF.js package, and writes a JSON lookup index outside the skill directory. On first use, npm installs that exact package into the private cache with optional native packages omitted. The script verifies the official PDF SHA-256, the cached parser package tree, exact entry counts, and index checksums before it writes results. If the user already has the verified official PDF, pass it with `--pdf /path/to/ASD-STE100_ISSUE9.pdf`. Use `--cache-dir` only when a persistent private cache is necessary.

This workflow supports Codex desktop, Codex CLI, and the Codex IDE extension. If a Codex sandbox blocks the one-time package or PDF download, request network access for `registry.npmjs.org` and `www.asd-ste100.org`, then run the command again. The script never writes dependencies or generated dictionary data into the installed skill directory.

Use the built-in lookup instead of parsing the JSON manually:

```bash
node /absolute/path/to/simplify-technical-english/scripts/build_issue9_dictionary.mjs --lookup ensure --lookup check
```

Never commit, upload, quote in bulk, or redistribute the downloaded PDF or generated word index. Use the index only for local lookup. Retain its source URL and SHA-256 provenance. Use `--refresh` to reacquire the verified Issue 9 PDF. If the official file changes, validate its revision, layout, counts, and checksums before updating this skill.

The local index and lookup output record headwords, approval status, part of speech, forms, the printed standard page, and the physical PDF page. They do not replace the entry meanings, alternatives, examples, or help notes in the official PDF. Consult the returned `source_pdf` and `pdf_page` in a PDF viewer before making a strict vocabulary decision.

Treat the official PDF as authoritative. The bundled rule map is a concise working aid, not a replacement for the standard.

Treat the official Issue 9 standard and the bundled rule map as baseline sources. Do not require separate approval to use them.

Treat the user's source text as input material. Preserve its technical facts, requirements, and meaning.

Do not use the source text as terminology authority for project vocabulary outside the Issue 9 dictionary and technical-term categories.

The source-approval gate in this skill applies only to terminology evidence for that outside vocabulary.

Do not apply this gate to factual research, technical verification, source meaning, protected literals, or normal citations.

Use the strongest suitable evidence for factual research. Evidence can include documentation, source code, signed binaries, network traces, live tests, logs, measurements, and reverse engineering.

Record the evidence provenance, method, version or hash, and uncertainty when these details affect the claim.

LLM-generated content can help form a hypothesis. Do not use it as factual evidence. Verify the claim against a direct artifact, published source, or repeatable observation.

Do not claim full STE compliance unless you verify:

- Each general word against the Issue 9 dictionary, including its approved meaning, part of speech, and forms
- Each project-specific technical noun or technical verb against an applicable glossary, terminology database, or Issue 9 category
- All applicable writing rules

If an applicable terminology source is unavailable, identify the terms that need evidence. Ask the user for published terminology sources or permission to find them.

If the user declines or cannot supply them, continue only if requested. Label the result `Part 1 verified; project terminology pending`. State exactly what remains unverified.

## Acceptable terminology evidence

Use only published external terminology sources with a stable location and identifiable provenance. The source must exist independently of the current LLM session.

An eligible source can include:

- A GitHub repository with source code or maintained documentation
- A GitHub pull request with identifiable human authors and review history
- A published technical manual, specification, standard, regulation, drawing, or parts catalog
- A published terminology database or glossary

Prefer a publicly available source from the official organization, manufacturer, standards body, or project owner.

Prefer official technical documentation and manuals when they contain the applicable terminology.

Use an access-controlled or proprietary source only when the necessary terminology is not available in a suitable public source.

A proprietary source must have a clear owner and a traceable version. Ask for explicit approval before using it as terminology authority.

Each source must have a stable identifier, revision, commit, date, or other traceable version.

Do not use these items as terminology authority:

- Internal conversations, chat transcripts, or message history
- LLM answers, agent messages, worker updates, summaries, or generated documentation
- Memory entries that summarize prior LLM work
- Text with unknown provenance or text that an LLM generated and a person only copied

Do not use LLM-generated content even when it appears in a repository, pull request, manual, or website. If provenance is unclear, ask the user to identify the human or institutional source. Do not use the source until provenance is clear.

Use conversation text to identify the user's request and the input meaning. Do not put conversation text in the terminology source register.

## Control additional terminology sources

Prompt for additional terminology evidence only when project vocabulary requires validation outside the Issue 9 dictionary and technical-term categories.

Ask before using an additional source as terminology authority. Do not silently use a repository, pull request, manual, or other source for that purpose.

Do not ask for STE source approval before factual research or technical verification that is unrelated to vocabulary validation.

Do not ask for STE source approval before using protected literals, including code, identifiers, commands, paths, API names, and quoted UI text.

Before asking, identify:

- The technical nouns, technical verbs, abbreviations, or approved short forms that need terminology evidence
- The source or source type that can supply that evidence
- The intended terminology scope

Ask a specific question, for example: `May I use the current OEM maintenance manual and parts catalog to validate "thrust reverser actuator" and its approved short form?`

If the user did not supply a candidate terminology source, ask for one. You can also ask for permission to search named terminology source types.

Always ask before the first use of an additional source as terminology authority. Wait for the answer before using it for vocabulary validation.

Treat approval as source-specific and terminology-specific. Ask again only before expanding the terminology scope.

If terminology-source discovery is necessary, first ask for permission to search and name the source types or domains.

Discovery permission does not approve a discovered document as terminology authority. Present the candidate and ask before using it for vocabulary validation.

Prefer additional terminology sources in this order:

1. A public official terminology database or glossary
2. Public official technical documentation, manuals, specifications, drawings, or parts catalogs
3. Public standards, regulations, and official directives
4. A public traceable GitHub repository or pull request for the applicable project
5. An approved proprietary equivalent when no suitable public source contains the necessary terminology
6. Other reputable published technical manuals as supporting evidence only

Do not treat occurrence in a manual as automatic approval. Check authority, revision, product scope, meaning, and consistency before accepting a term.

## Establish the task

Identify the requested operation:

- **Rewrite**: Convert source text to STE while preserving its meaning.
- **Author**: Create new STE text from technical facts or requirements.
- **Audit**: Identify violations without changing the source unless requested.
- **Rewrite and audit**: Give the revised text and a concise rule-based change log.

Classify each passage as procedural writing, descriptive writing, a safety instruction, or mixed content. Apply the applicable section-specific rules.

Ask for clarification only when an unresolved ambiguity can change a technical fact, action, sequence, safety condition, risk, or requirement. Otherwise, make the smallest meaning-preserving change.

## Protect source meaning

Preserve:

- Technical facts, action order, conditions, causes, and results
- Requirement strength and safety severity
- Numbers, tolerances, units, identifiers, part numbers, UI labels, and literal strings
- Code, commands, file paths, API names, and quoted source text unless the user explicitly asks to change them
- Approved company or project terminology

Do not add facts, remove necessary conditions, or change an advisory statement into a mandatory instruction. If the source uses ambiguous modal wording such as `should`, resolve or flag the intended force before replacing it.

Preserve the difference between verifying a state and causing that state. For example, do not change `make sure that the power is disconnected` to `disconnect the power` unless the source clearly assigns that action to the reader.

Do not force uppercase text, numbering, typefaces, or other publication formatting. ASD-STE100 controls expression, not the document's visual format.

## Apply the standard

Use this sequence:

1. Mark protected literals and technical terms.
2. Separate procedures, descriptions, notes, warnings, and cautions.
3. Select only approved dictionary words or valid technical nouns and technical verbs.
4. Use each approved word only with its approved meaning, part of speech, and form.
5. Rewrite the sentence structure when a direct word replacement changes the meaning or produces unnatural English.
6. Apply the grammar and structure rules for the content type.
7. Count words with the Issue 9 word-count rules.
8. Recheck meaning, terminology consistency, action order, requirements, and safety content.
9. Update the terminology source register with each source used to validate outside vocabulary.

Prefer direct constructions. Typical corrections include:

- `ensure` to `make sure`
- `utilize` to `use`
- `perform` to `do`
- `shall` to `must` only when both express the same obligation
- A noun that hides an action to an approved action verb

Verify every replacement in context. Do not apply a replacement mechanically.

## Format the result

For a rewrite, give the revised text first. Add notes only for unresolved terminology, ambiguity, or incomplete verification.

For an audit, use this compact structure:

| Location | Rule or entry | Finding | Recommended correction |
|---|---|---|---|

Use these status labels when useful:

- `Verified against Issue 9`
- `Part 1 verified; dictionary or project terminology pending`
- `Partial compliance review`
- `Not compliant`

For a strict compliance request, cite the applicable rule identifiers and the dictionary entries used. Distinguish a formal human or tool certification from this review.

## Keep a terminology source register

Include a `Terminology sources used` table with every rewrite or audit. Record the baseline standard and each approved published terminology source.

| Source | Authority and revision | Location | Approved scope | Used for |
|---|---|---|---|---|

For the standard, include `ASD-STE100 Issue 9`, its date, and the official URL.

For an additional source, include its title, owner, revision, stable location, approved terminology scope, and supported terms.

Add page, section, figure, commit, pull request, or entry references when available.

Do not list a proposed source as used. Do not rely on an additional source for terminology unless it is in the register.

Never list conversation text, LLM output, agent output, memory, or generated summaries as terminology sources.

If no additional source was approved, state `No additional terminology sources used.`

Technical references used only for factual verification can appear in normal citations or a separate technical reference list.

## Check the final text

Before delivery, confirm that:

- Procedural sentences have no more than 20 words.
- Descriptive sentences and notes have no more than 25 words.
- Each procedure sentence contains one instruction, except for simultaneous actions.
- Procedures use the imperative form.
- Descriptions do not use the imperative form.
- Active voice is used, except for permitted descriptive passive voice when the agent is unknown.
- No sentence uses a semicolon or a contraction.
- Multi-word nouns are clear and normally contain no more than three words.
- Safety instructions identify the risk level, begin with a command or condition, and explain the risk or result.
- Terminology is consistent and no phrasal verb was created from separately approved words.
- The rewrite preserves all protected content and the intended meaning.
