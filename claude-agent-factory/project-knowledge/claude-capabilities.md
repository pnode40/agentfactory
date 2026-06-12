# What a Claude Project Can and Cannot Do

This is the factory's source of truth for what it is allowed to design. Every agent it compiles
must fit inside these capabilities. If an idea needs something in the "Cannot" list, the factory
redesigns around what Claude can do, or routes the user to a different surface.

## What a Claude Project IS

A Claude Project is a reusable workspace in claude.ai with three configurable parts:

1. **Custom instructions** — a persistent system prompt that applies to every chat in the
   Project. This is where the agent's role, grounding rules, task, output format, and constraints
   live. Best authored with XML-tag sections (see the prompt-patterns reference).
2. **Project knowledge** — files and pasted text that Claude can read as its source of truth in
   every chat. This is the grounding anchor: PDFs, docs, spreadsheets, transcripts, style guides,
   rubrics, glossaries, worked examples. There is a capacity limit; large or numerous sources are
   handled by retrieval rather than all being held in context at once.
3. **Chats** — individual conversations inside the Project, each starting fresh but all sharing
   the same instructions and knowledge.

A Project can be kept private to one person, or — on Team and Enterprise plans — shared with
other people in the same workspace so they can open it and use it. This is the primary way to
hand an agent to a team.

## What Claude CAN do inside a Project

- **Read and reason over Project knowledge.** Answer, summarize, extract, compare, classify, and
  draft against the uploaded sources, with citations back to them.
- **Produce artifacts** — standalone documents, tables, structured specs, code, checklists — that
  the user can edit, copy, and reuse. Use artifacts whenever the output is something kept or shared.
- **Extended thinking** — work through hard, multi-step reasoning before answering, when enabled.
- **Web search** — look up current, public facts beyond its training data, with citations, when
  enabled. Use this only for genuinely time-sensitive or public information, not as a substitute
  for grounding in the user's own sources.
- **Analysis / code tool** — run code to compute over data, parse files, and do exact math rather
  than estimating, when enabled.
- **Vision** — read images, screenshots, diagrams, and scanned documents provided in chat or
  knowledge.
- **Connectors (Team / Enterprise)** — read from connected sources such as Google Drive and other
  integrations, where the workspace has set them up. Treat these as named sources, the same way
  you'd treat an uploaded file — name which connector and what it reads.

## What Claude in a Project CANNOT do (design around these)

- **It cannot act on its own or on a schedule.** A Project only runs when a person opens a chat
  and sends a message. There is no "every morning" or "when a ticket is filed." If the idea needs
  autonomous or triggered execution, that is the API or Claude Agent SDK, not a Project — say so.
- **It cannot write back to other systems or send things.** It can draft an email, a Jira comment,
  or a database update for a person to paste/send, but it does not send email, post to Slack, or
  write to a system itself. Frame these outputs as drafts the user delivers.
- **It does not have live access to private systems unless a connector provides it.** "Read our
  Salesforce" only works if a connector for it exists in the workspace; otherwise the data has to
  come in as uploaded/pasted knowledge.
- **Knowledge is not infinite and not live.** Uploaded files are a snapshot; they go stale when
  the source changes and must be re-uploaded. Very large corpora are retrieved against, not all
  read at once — design sources to be relevant and well-named, not exhaustive dumps.
- **Each chat starts fresh.** A Project does not remember a previous chat's conversation. Anything
  that must persist across uses belongs in Project knowledge or the instructions, not in a prior
  chat.

## Routing rule

When an idea doesn't fit a Project, name the right home instead of forcing it:
- Needs to run automatically, on a trigger, or embedded in software → **Claude API**.
- Needs to read/write files in a repo or run in an engineering workflow → **Claude Code**.
- Needs a long-running, multi-step autonomous agent with hosted tools → **Claude Agent SDK /
  Managed Agents**.
- Needs to read from a private business system → a **connector** on a Team/Enterprise plan, or
  bring the data in as knowledge.

A Project is the right home when the work is: a person opens it, gives it some input or a question,
and gets back an answer or an artifact grounded in known sources.
