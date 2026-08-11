# ASD-STE100 Simplified Technical English skill

ASD-STE100 Simplified Technical English is a controlled natural language and an international standard for technical documentation. It uses writing rules and a controlled dictionary to make technical text easier to understand. [Learn more about ASD-STE100](https://www.asd-ste100.org/about_STE.html).

You can use this skill in Codex and Claude Code. Use it to write, rewrite, and audit technical documents against ASD-STE100 Issue 9. The skill helps the agent keep the technical meaning and use controlled general vocabulary.

> The author used the `simplify-technical-english` skill to write this README.

## Installation

Give this instruction to your agent harness:

> Install the skill from `https://github.com/sberan/simplify-technical-english`.

## Usage

Use this skill to write, rewrite, audit, or rewrite and audit technical documents.

You can use these examples in Codex and Claude Code.

Examples:

- `Write this procedure in ASD-STE100 Simplified Technical English.`
- `Rewrite this technical description in STE.`
- `Audit this safety instruction against ASD-STE100 Issue 9.`
- `Rewrite and audit this document in controlled technical English.`
- `Examine this document and identify the applicable ASD-STE100 Issue 9 rules.`

## Agent instructions: Codex

Clone this repository into your personal Codex skills directory:

```bash
git clone https://github.com/sberan/simplify-technical-english.git ~/.codex/skills/simplify-technical-english
```

Invoke the skill as `$simplify-technical-english`. Codex can also select the skill automatically from its description.

## Agent instructions: Claude Code

Clone this repository into your personal Claude Code skills directory:

```bash
git clone https://github.com/sberan/simplify-technical-english.git ~/.claude/skills/simplify-technical-english
```

Invoke the skill as `/simplify-technical-english`. Claude Code can also select the skill automatically from its description.

For a project installation, put the repository in this directory:

```text
<project>/.claude/skills/simplify-technical-english
```

If an agent does not find a new top-level skill directory, start a new agent session.

## Repository content

- `SKILL.md` contains the agent instructions.
- `agents/openai.yaml` contains Codex display metadata and the default prompt. This file is only for Codex.

## Authority and limits

The [official ASD-STE100 Issue 9 PDF](https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf) is the authority. This repository does not include or replace that publication.

This skill is not an official ASD-STE100 publication. It does not give formal certification.

## Source register

| Source | Authority and revision | Location | Approved scope | Used for |
|---|---|---|---|---|
| ASD-STE100 Issue 9 | ASD, 2025-01-15 | [Official PDF](https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf) | Writing rules and general vocabulary | README authoring and vocabulary checks |
| ASD STEMG | Official website, accessed 2026-08-10 | [About ASD-STE100](https://www.asd-ste100.org/about_STE.html) | Factual information | ASD-STE100 description |

No additional terminology sources used.
