---
name: simplify-technical-english
description: Rewrite, author, and audit technical documentation against ASD-STE100 Simplified Technical English Issue 9, with approved published terminology evidence for project vocabulary outside the standard. Reject conversations and LLM-generated material as terminology authority. Use when a user asks for Simplified Technical English, STE, ASD-STE100, controlled technical English, an STE rewrite, an STE compliance review, or STE-compliant procedural, descriptive, or safety text. Do not use for ordinary plain-language editing unless the user requests STE or ASD-STE100.
---

# ASD-STE100 Simplified Technical English

Use the verified official ASD-STE100 Issue 9 PDF as the authority for writing rules and dictionary decisions. Preserve the source meaning and technical requirements.

Official PDF: `https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf`

## Use with Codex or Claude Code

This skill uses the cross-compatible Agent Skills layout. Keep `SKILL.md` and `scripts/` together in one `simplify-technical-english` directory.

- For a personal Codex installation, put the directory in `~/.codex/skills/` and invoke it as `$simplify-technical-english`.
- For a personal Claude Code installation, put the directory in `~/.claude/skills/` and invoke it as `/simplify-technical-english`.
- For a project-specific Claude Code installation, put the directory in `.claude/skills/`.

Both agents can also select the skill automatically from its frontmatter description.

## Get the verified PDF and dictionary index

Resolve the script path relative to this `SKILL.md`. Run it with an absolute path:

```bash
node /absolute/path/to/simplify-technical-english/scripts/build_issue9_dictionary.mjs
```

Look up words with repeated `--lookup` options:

```bash
node /absolute/path/to/simplify-technical-english/scripts/build_issue9_dictionary.mjs --lookup ensure --lookup check
```

The script requires Node.js 18 or newer and npm. It downloads and verifies the official Issue 9 PDF, installs a pinned PDF.js package in a private writable cache, and builds a local JSON index. It does not require Python, Poppler, a browser, or native PDF-rendering packages.

If an agent sandbox blocks first-use downloads, request network access for `registry.npmjs.org` and `www.asd-ste100.org`, then run the command again. Use `--pdf PATH` for an existing verified copy. Use `--cache-dir PATH` only when a persistent private cache is necessary.

Use the returned `source_pdf` and `pdf_page` to inspect the applicable dictionary entry. Read the applicable Part 1 sections directly from the verified PDF. The JSON index does not include approved meanings, alternatives, examples, or help notes.

Do not commit, upload, quote in bulk, or redistribute the PDF or generated index. Treat the official PDF as the baseline source without asking for separate approval.

## Perform the task

1. Identify whether the request is an authoring, rewrite, audit, or rewrite-and-audit task.
2. Classify the content as procedural, descriptive, safety-related, or mixed.
3. Protect technical facts, action order, conditions, requirement strength, safety severity, numbers, units, identifiers, code, commands, paths, API names, and quoted labels.
4. Apply all applicable Part 1 rules from the verified PDF.
5. Check each general word against its Part 2 entry, including meaning, part of speech, form, alternatives, and help notes.
6. Validate each project-specific technical noun or technical verb against an approved terminology source or the applicable Issue 9 category.
7. Recheck meaning, terminology consistency, action order, requirements, and safety content.

Ask for clarification only when ambiguity can change a technical fact, action, sequence, condition, risk, or requirement. Do not replace a verification instruction with an action instruction unless the source assigns that action to the reader.

## Control additional terminology sources

Ask before using any source other than the official Issue 9 PDF as terminology authority. Identify the terms, proposed source, and intended scope. Treat approval as source-specific and terminology-specific.

Use only published sources with identifiable human or institutional provenance and a stable revision, date, commit, pull request, section, or other identifier. Prefer official glossaries, terminology databases, manuals, specifications, regulations, drawings, parts catalogs, and maintained project documentation.

Do not use conversations, chat transcripts, LLM output, agent output, memory, generated summaries, or text with unclear provenance as terminology authority. Do not use LLM-generated text merely because it appears in a repository or document.

Ask explicitly before using an access-controlled or proprietary source. Do not treat occurrence in a manual as automatic approval. Check authority, revision, product scope, meaning, and consistency.

Apply this approval gate only to terminology validation. Do not apply it to factual research, technical verification, protected literals, source meaning, or normal citations.

If terminology evidence is unavailable, identify the unresolved terms. Continue only if requested and label the result `Part 1 verified; project terminology pending`.

## Report the result

For a rewrite, give the revised text first. Add only necessary notes about ambiguity, pending terminology, or incomplete verification.

For an audit, use:

| Location | Rule or entry | Finding | Recommended correction |
|---|---|---|---|

For a strict review, cite the applicable Issue 9 rule identifiers and dictionary entries. Do not claim full STE compliance unless all applicable Part 1 rules, general-vocabulary uses, technical terms, and meaning-affecting ambiguities were verified. Distinguish this review from formal certification.

Include this source register with every result:

| Source | Authority and revision | Location | Approved scope | Used for |
|---|---|---|---|---|

Always list ASD-STE100 Issue 9, dated 2025-01-15, with the official URL. List each approved additional terminology source with its supported terms. If none was approved, state `No additional terminology sources used.` Never list conversation text, LLM output, agent output, memory, or generated summaries as terminology sources.
