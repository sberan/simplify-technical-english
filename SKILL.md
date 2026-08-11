---
name: simplify-technical-english
description: >-
  Write, rewrite, and audit technical documents with ASD-STE100 Simplified Technical English Issue 9.
  Use published terminology evidence for project vocabulary that is not in the standard.
  Do not use conversations or LLM-generated material as terminology authority.
  Use this skill for STE, ASD-STE100, controlled technical English, STE rewrites, compliance reviews, or STE-compliant technical text.
  Do not use it for a plain-language edit unless the user requests STE or ASD-STE100.
---

# ASD-STE100 Simplified Technical English

Use the verified official ASD-STE100 Issue 9 PDF as the authority. Keep the source meaning and all technical requirements.

Official PDF: `https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf`

## Use the skill with Codex or Claude Code

Keep `SKILL.md` and `scripts/` in one `simplify-technical-english` directory.

- For Codex, put the directory in `~/.codex/skills/`. Invoke the skill as `$simplify-technical-english`.
- For Claude Code, put the directory in `~/.claude/skills/`. Invoke the skill as `/simplify-technical-english`.
- For a Claude Code project, put the directory in `.claude/skills/`.

Each agent can also select the skill from the frontmatter description.

## Get the verified PDF and word index

Before you do the task, start the script to make or load the private word index. Do not tell the user to start it.

Resolve the script path from this `SKILL.md`. Use an absolute path in the command:

```bash
node /absolute/path/to/simplify-technical-english/scripts/build_issue9_dictionary.mjs
```

Put `--lookup` before each word that you want to find:

```bash
node /absolute/path/to/simplify-technical-english/scripts/build_issue9_dictionary.mjs --lookup ensure --lookup check
```

You must have Node.js 18 or newer and npm. The script gets the official PDF and checks its SHA-256. It then makes a private JSON word index.

If a sandbox blocks the first download, get access to `registry.npmjs.org` and `www.asd-ste100.org`. Then, enter the command again.

Use `--pdf PATH` for an existing verified PDF. Use `--cache-dir PATH` only when you must keep the private cache.

Use `source_pdf` and `pdf_page` to find the applicable dictionary entry. Read the applicable Part 1 rules in the verified PDF.

Use `references/issue-9-rule-map.md` only to find applicable rule identifiers. Read the verified PDF before you apply a rule.

The JSON index does not contain approved meanings, alternatives, examples, or help notes. Read this information in the verified PDF.

Do not commit, upload, or redistribute the PDF or generated index. Use the official PDF as the baseline source without additional approval.

## Keep information relevant

Include information only when it helps the reader do the task or prevents an error. Include a necessary limit only when the reader must know it.

Do not give information about software, packages, dependencies, or alternatives that the task does not use.

Do not give information about the private word-index process in a user document. Give this information only when the task or a failure makes it necessary.

## Do the task

1. Identify the task as authoring, rewrite, audit, or rewrite-and-audit.
2. Identify the content as procedural, descriptive, safety-related, or mixed.
3. Keep technical facts, task sequence, conditions, requirement strength, safety severity, numbers, units, identifiers, code, commands, and paths unchanged. Also keep API names and quoted labels unchanged.
4. Remove information that does not satisfy the relevance requirements in this skill.
5. Apply all applicable Part 1 rules from the verified PDF.
6. Examine each general word in Part 2. Make sure that its meaning, part of speech, form, alternatives, and help notes are correct.
7. Validate each project technical noun and technical verb against an approved source or the applicable Issue 9 category.
8. Then, make sure that the meaning, terminology, task sequence, requirements, and safety content are correct.

Get clarification only when ambiguity can change a technical fact, task, sequence, condition, risk, or requirement.

Do not change a verification instruction into an instruction to do a task. You can change it only when the source gives that task to the reader.

## Control additional terminology sources

Get user approval before you use a source other than the official Issue 9 PDF as terminology authority. Identify the terms, source, and scope.

Use only published sources with human or institutional provenance and a stable identifier. Prefer official glossaries, terminology databases, manuals, specifications, regulations, drawings, parts catalogs, and maintained project documents.

Do not use conversation text, LLM output, agent output, memory, generated summaries, or material with unclear provenance as terminology authority.

Get user approval before you use an access-controlled or proprietary source. Make sure that its authority, revision, product scope, meaning, and terminology are correct.

Use this approval gate only for terminology validation. Do not use it for factual research, technical verification, protected literals, source meaning, or normal citations.

If terminology evidence is not available, identify the unresolved terms. Continue only when the user requests it. Add this label: `Part 1 verified; project terminology pending`.

## Give the result

For a rewrite, give the revised text first. Add notes only for ambiguity, pending terminology, or verification that is not complete.

Do not identify information that you removed under the relevance requirements.

For an audit, use this table:

| Location | Rule or entry | Finding | Recommended correction |
|---|---|---|---|

For a strict examination, identify the applicable Issue 9 rules and dictionary entries.

Before you claim full STE compliance, examine all applicable rules, vocabulary, project terms, and meaning-related ambiguities. This examination is not formal certification.

Include this source register with each result:

| Source | Authority and revision | Location | Approved scope | Used for |
|---|---|---|---|---|

Always include ASD-STE100 Issue 9, dated 2025-01-15, and the official URL. Include each approved terminology source and its supported terms.

If there is no approved additional source, write `No additional terminology sources used.`

Do not identify generated material as a terminology source.

## Source register for this file

| Source | Authority and revision | Location | Approved scope | Used for |
|---|---|---|---|---|
| ASD-STE100 Issue 9 | ASD, 2025-01-15 | `https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf` | Writing rules and general vocabulary | Skill instructions and vocabulary checks |

No additional terminology sources used.
