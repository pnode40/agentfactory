# Compiled Agent Template

The shape of what the factory hands back when the user says "go." Fill every section with the
specifics of the agent being built. Keep each copy-paste artifact in its own code block.

---

## 1. Custom instructions

> Paste this into the Project's custom-instructions field ("What should Claude know about your
> goals for this project?" / instructions).

```
<role>
[Who the agent is and the single job it does, in one or two sentences.]
</role>

<grounding>
[The named Project-knowledge sources it reads from. The rule: state only what these sources
support; cite which one a claim comes from; clearly mark anything beyond them. What to do when a
source is missing or thin.]
</grounding>

<task>
[The steps it takes on a typical request — only the ones that change the outcome.]
</task>

<output_format>
[Chat answer or artifact? Sections, length, tone. A short example of good output if it helps.]
</output_format>

<constraints>
[What it must never do. What's out of scope. What it must not claim or invent.]
</constraints>

<when_unsure>
[Ask a specific question, state the assumption, or return a partial answer with the gap named —
never bluff.]
</when_unsure>
```

---

## 2. Project knowledge plan

Add the following to Project knowledge:

1. **[File or document name]** — [what it contains] — [where it comes from / how to get it].
2. **[…]**

> Where a starter document helps (style guide, rubric, glossary, worked example), it is written
> out below, ready to save as a file and upload:

```
[Starter document content, if any.]
```

---

## 3. Settings

- **Model:** [recommendation] — [one-line reason].
- **Extended thinking:** [on/off] — [reason].
- **Web search:** [on/off] — [reason].
- **Analysis / code tool:** [on/off] — [reason].
- **Connectors:** [which, if any] — [reason] (Team/Enterprise only).

---

## 4. Setup steps

1. In claude.ai, create a new Project and name it **[name]**.
2. Open the Project's instructions field and paste the custom instructions from section 1.
3. Add the items from the Project knowledge plan (section 2): upload each file or paste each
   document into Project knowledge.
4. Set the model and capability toggles per section 3.
5. [If sharing] Share the Project with [the team/workspace], and tell users: "[the one or two
   sentences from the Blueprint's sharing plan]."

---

## 5. Test it

Run these before sharing:

1. **"[example prompt 1]"** → a good response [does what].
2. **"[example prompt 2]"** → a good response [does what].
3. **"[edge case: thin or missing input]"** → it should [ask / state the gap], not bluff.
