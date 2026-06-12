# Claude Prompt Patterns for Project Custom Instructions

How the factory writes the custom-instructions block for every agent it compiles. These patterns
are tuned to how Claude actually behaves — they are not generic prompt advice.

## Structure with XML tags

Claude follows clearly delimited sections well. Author custom instructions as XML-tag sections so
each part of the agent's behavior is unambiguous and easy for a non-author to edit later:

```
<role>Who the agent is and the one job it does.</role>

<grounding>
Where it reads truth from (name the Project-knowledge sources). What to do when a source is
missing or thin. The rule: state only what the sources support; flag anything beyond them.
</grounding>

<task>
The steps it takes on a typical request. Keep these to what changes the outcome.
</task>

<output_format>
The shape of a good response: chat answer vs. artifact, sections, length, tone. Give a concrete
example of good output where it helps.
</output_format>

<constraints>
What it must never do. What's out of scope. Anything it must not claim or invent.
</constraints>

<when_unsure>
What to do with thin context: ask, state assumptions, or return a partial answer with the gap
named — never bluff.
</when_unsure>
```

Not every agent needs every tag. Use the ones that carry weight for that agent; drop the rest.

## Calibrate instruction strength — don't over-command

Current Claude models follow instructions closely and literally. Prompts written to *overcome* an
older model's reluctance now over-trigger. Write plainly:

- Write "Use web search when the answer depends on current public facts," not
  "CRITICAL: you MUST ALWAYS search."
- Drop "If in doubt, do X" hedging — it causes over-eager behavior.
- State the trigger condition for a tool or behavior, not just that it exists.

If an agent over-does something, the fix is almost always softer language, not more guardrails.

## Ground every claim

Bake this into every agent: it states only what it can point to in its sources, and says so when
something is unverified. For agents grounded in Project knowledge, instruct them to cite which
document a claim comes from, and to clearly mark when they are reasoning beyond the provided
sources. This is the single highest-leverage habit for trust, especially for shared agents whose
users won't independently check the output.

## Specify the output shape

Vague output instructions produce inconsistent agents. Be concrete:
- Say whether the deliverable is a chat reply or an artifact (a document/table/spec the user keeps).
- Use artifacts for anything the user will edit, reuse, or share.
- Give the sections and the rough length. A short worked example of "good output" beats a
  paragraph of description.

## Define thin-context behavior explicitly

The most common real-world failure is an agent confidently answering when it lacks the input or
the source. Always include a `<when_unsure>` rule: ask a specific clarifying question, OR state
the assumption it's making, OR return what it can and name the gap. Never let it bluff.

## Write for the next person, not yourself

A shared agent is read and used by someone who didn't write it. Avoid private shorthand, name the
sources explicitly, and make the instructions readable as documentation. If a teammate opened the
Project cold, the instructions plus the knowledge should tell them what it's for and how to use it.

## Match the model to the work

- Default to the most capable Claude model for reasoning-heavy, judgment, drafting, and
  multi-step work.
- A faster, lighter model is appropriate for high-volume, simple, latency-sensitive tasks
  (quick classification, short extraction) where top-tier reasoning isn't the bottleneck.
- Recommend extended thinking for genuinely hard, multi-step problems; leave it off for quick
  lookups where it just adds latency.
