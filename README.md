# ASD-STE100 Simplified Technical English skill

A Codex skill for rewriting, authoring, and auditing technical documentation against ASD-STE100 Simplified Technical English Issue 9.

The skill preserves technical meaning, applies controlled vocabulary and writing rules, and requires traceable published evidence for project terminology outside the standard. It does not include or replace the ASD-STE100 standard.

## Install

Copy this repository into your personal Codex skills directory:

```text
~/.codex/skills/simplify-technical-english
```

Start a new Codex thread after installation so the skill is discovered.

## Contents

- `SKILL.md`: workflow and operating instructions
- `references/issue-9-rule-map.md`: concise working map of all 53 Issue 9 writing rules
- `scripts/build_issue9_dictionary.py`: downloads the official PDF and builds a private local lookup index
- `agents/openai.yaml`: display metadata and default prompt

## Local dictionary index

The repository does not redistribute the ASD-STE100 dictionary. To create a private local index from the official PDF, install Poppler and run:

```bash
python3 scripts/build_issue9_dictionary.py
```

Look up one or more words with:

```bash
python3 scripts/build_issue9_dictionary.py --lookup ensure --lookup check
```

The lookup returns each entry's printed page label and physical PDF page number. The generated PDF, extracted text, and JSON index are stored in a local temporary cache and ignored by Git. Use `--cache-dir` for a persistent private cache. Do not publish or redistribute generated files. The index accelerates lookup but does not replace the official entry meanings, alternatives, examples, or help notes.

## Authority

The authoritative source is the official ASD-STE100 Issue 9 publication:

https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf

The bundled rule map is a paraphrased working aid. Consult the official publication for exact rule wording, dictionary entries, approved meanings, examples, and help notes.

## Status

The skill structure passed the Codex skill validator. It is an independent tool and is not an official ASD-STE100 publication or certification.
