# Claude Agent Factory

A factory for building **Claude agents** — designed around what Claude actually does well, not a
generic config generator. It is the Claude-native counterpart to the Copilot Studio agent factory.

The factory itself is a **Claude Project** you set up once in claude.ai. You describe a rough
agent idea; it runs a consultative workflow (diagnose → consult → blueprint → confirm → compile)
and hands back a complete, copy-paste-ready Claude Project: custom instructions, a project-knowledge
plan, recommended settings, setup steps, and test prompts.

Every agent it produces is **also a Claude Project** — system prompt plus knowledge, no code — so
you can use it yourself or share it with a team on a Team/Enterprise plan. No infrastructure to run.

## What's in here

| File | What it is |
|---|---|
| `factory-instructions.md` | The factory's custom instructions. Paste this into the Project's instructions field. This is the engine. |
| `project-knowledge/claude-capabilities.md` | What a Claude Project can and cannot do. Grounds the factory so it only designs to real capabilities. Upload to Project knowledge. |
| `project-knowledge/prompt-patterns.md` | How to write Claude custom instructions (XML structure, grounding, calibrated instruction strength). Upload to Project knowledge. |
| `project-knowledge/agent-template.md` | The shape of every compiled agent the factory returns. Upload to Project knowledge. |

## Set up the factory (one time, ~5 minutes)

1. Go to **claude.ai → Projects → Create project**. Name it **Claude Agent Factory**.
2. Open the project's **instructions** field and paste the full contents of
   `factory-instructions.md`.
3. Add all three files in `project-knowledge/` to the project's **knowledge** (upload them, or
   paste each one as a knowledge document).
4. Set the model to the most capable available (the factory does reasoning-heavy design work) and
   turn **extended thinking on**. Web search and the analysis tool are optional — leave them off
   unless you want the factory to look up current product facts while it designs.
5. Start a chat and describe the agent you want to build.

## Use it

Open a chat in the factory Project and describe your idea in plain language — e.g. *"I want an
agent that helps our curriculum team turn raw lesson notes into standards-aligned lesson
summaries."* The factory will:

1. Diagnose what's under-specified and name the most likely failure mode.
2. Ask up to four sharpening questions (only the ones that change the design).
3. Show a **Blueprint** and ask "Build this, or adjust?"
4. On your go, compile the full Claude Project configuration, ready to paste.

Then follow the compiled agent's own **Setup steps** to stand it up as a new Project, and its
**Test it** prompts to confirm it works before sharing.

## Sharing agents with a team

Agents the factory builds are Claude Projects. On a Team or Enterprise plan you can share a
Project with your workspace so teammates open and use it — no prompt-writing required of them.
The factory writes a short "tell your users this" note into each agent's sharing plan, and flags
anything that must **not** go into a shared Project's knowledge (secrets, PII, anything the
audience shouldn't see). Keep those out.

## Why this is separate from the rest of the repo

The original Agent Factory in this repo is a deployed web app whose runtime engine is Azure
OpenAI; it emits text configs. This factory takes a different shape on purpose: it lives inside
Claude as a Project, is tuned specifically to Claude's capabilities (Project knowledge, artifacts,
extended thinking, web search, connectors), and the agents it produces run in Claude too. Nothing
here depends on the web app, and it leaves that app untouched.
