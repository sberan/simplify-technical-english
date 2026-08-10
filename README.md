# ASD-STE100 Simplified Technical English skill

A Codex skill for rewriting, authoring, and auditing technical documentation against ASD-STE100 Simplified Technical English Issue 9.

The skill preserves technical meaning, applies controlled vocabulary and writing rules, and requires traceable published evidence for project terminology outside the standard. It does not include or replace the ASD-STE100 standard.

## Install

Copy this repository into your personal Codex skills directory for Codex desktop, Codex CLI, or the Codex IDE extension:

```text
~/.codex/skills/simplify-technical-english
```

Codex detects installed skills and can activate this skill explicitly with `$simplify-technical-english` or implicitly from its description. If Codex does not detect a changed skill, restart Codex.

## Contents

- `SKILL.md`: workflow and operating instructions
- `references/issue-9-rule-map.md`: concise working map of all 53 Issue 9 writing rules
- `scripts/build_issue9_dictionary.mjs`: downloads the official PDF and builds a private local lookup index with Node.js
- `agents/openai.yaml`: display metadata and default prompt

## Local dictionary index

The repository does not redistribute the ASD-STE100 dictionary. To create a private local index from the official PDF, use Node.js 18 or newer with npm:

```bash
node scripts/build_issue9_dictionary.mjs
```

No Python, Poppler, browser, or native PDF-rendering package is required. On first use, the script installs the exact pinned `pdfjs-dist` package into its private writable cache with optional native packages omitted. It verifies the official PDF SHA-256, the installed parser package tree, exact entry counts, and generated index checksums. In a restricted Codex sandbox, allow the one-time connections to `registry.npmjs.org` and `www.asd-ste100.org`. You can avoid the PDF download with `--pdf /path/to/ASD-STE100_ISSUE9.pdf`; an arbitrary PDF is rejected.

Look up one or more words with:

```bash
node scripts/build_issue9_dictionary.mjs --lookup ensure --lookup check
```

The lookup returns each entry's printed page label and physical PDF page number. The generated PDF, JSON index, npm cache, and pinned parser are stored in a local temporary cache and ignored by Git. Use `--cache-dir` for a persistent private cache. Do not publish or redistribute generated files. The index accelerates lookup but does not replace the official entry meanings, alternatives, examples, or help notes.

## Authority

The authoritative source is the official ASD-STE100 Issue 9 publication:

https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf

The bundled rule map is a paraphrased working aid. Consult the official publication for exact rule wording, dictionary entries, approved meanings, examples, and help notes.

## Status

The skill structure passed the Codex skill validator. It is an independent tool and is not an official ASD-STE100 publication or certification.
