---
title: "Work with an AI agent"
description: "How a project made from the starter prepares Codex or Claude Code: the rules file, the skills, the subagents and the project notes."
sidebar:
  order: 3
---

Every project made from the starter carries the setup an AI coding agent needs, in the repository, so each
developer's agent follows the same rules and knows the same procedures. It works with the Codex CLI and with Claude
Code.

## What is in the repository

| File or folder                   | Read by                                                 | What it holds                                                                                                                          |
| -------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                      | Codex directly; Claude Code through `CLAUDE.md`         | The rules, a map of the repository, the commands, and which skill to use for which task. Kept short: Codex reads at most 32 KiB of it. |
| `CLAUDE.md`                      | Claude Code                                             | One line, `@AGENTS.md`, so both agents share one rules file.                                                                           |
| `.agents/skills/<name>/SKILL.md` | Codex (and Claude Code when `AGENTS.md` sends it there) | One procedure per recurring task: the steps, the exact commands, the checks and the known traps. A skill can have a `scripts/` folder. |
| `.codex/agents/*.toml`           | Codex                                                   | Project subagents, for example a reviewer that checks a diff against the rules.                                                        |
| `.codex/config.toml`             | Codex, once the project is trusted                      | Project settings such as the sandbox mode.                                                                                             |
| `notes/`                         | the agent, when `AGENTS.md` points there                | The project's own design decisions and operating knowledge.                                                                            |

The starter's kit ships three shared skills to every project: `kit-change` (change and roll out power-kit,
power-flowkit or a kit file), `docs-change` (write a page on this site) and `kit-troubleshooting` (known failures of
the tools and their fixes). A project adds its own skills next to them, for example a deploy skill.

Personal settings stay out of git: `AGENTS.override.md`, `CLAUDE.local.md`, the `.claude/` folder and the rest of
`.codex/` are ignored by the kit's `.gitignore`.

## Set up Codex on a project

1. Install the project's tools as in [Install](/docs/internal/guide/2-set-up/01-install/) and sign in to pac, az and gh.
2. Install the Codex CLI and sign in.
3. Start `codex` in the project folder and trust the project when asked, so it applies `.codex/config.toml`.
4. Ask it what it would do before letting it act, for example: "Which skill applies to deploying a changed flow to
   dev, and what are the commands? Change nothing." It should name the skill and the files it read.

## Keep the knowledge in the project

An agent learns things while it works: an environment detail, a trap, a decision. Ask it to write durable knowledge
into the project's notes, not into a private memory on one machine, so the next developer's agent starts with it.
Decisions go in the project's numbered decisions note; the current state in its next-steps note.

:::caution
The notes are in a private project repository. This site and the packages are public: an agent must never copy
environment names, ids, people's names or keys from the notes into them. Have the agent check a docs change before
the pull request.
:::

## Write a good skill

- One task per skill, named for the task (`deploy-dev`, `change-a-flow`). Recent Codex versions list skills by
  name, so the name must say when to use it; `AGENTS.md` repeats the list with "use it when".
- The front matter has `name` and `description`; the description says when the skill applies.
- Exact commands that work on Windows PowerShell, the checks to run, and what the agent must not do without asking.
- Link to the guide's pages instead of copying them, and update the skill when the procedure changes.
