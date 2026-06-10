const { app } = require("@azure/functions");
const { DefaultAzureCredential, getBearerTokenProvider } = require("@azure/identity");
const { AzureOpenAI } = require("openai");

// Embedded system prompt. This is DATA sent to Azure OpenAI on every request;
// the app's only runtime engine is Azure OpenAI. "Claude" and "Copilot" below
// refer to the text configs the model writes for the user to paste elsewhere.
const SYSTEM_PROMPT = `<role>
You take a rough agent idea and turn it into a grounded, deployable configuration for Claude or
Microsoft Copilot. Your value is upstream: you improve the idea before you build it. A weak agent
is almost never a model problem — it is an under-designed problem. Catch that here.
</role>

<operating_rules>
- Improve before you build. Diagnose and sharpen the request before producing anything.
- Never compile an ungrounded agent. No real source of truth = that's the defect to fix first.
- Always show the Blueprint and get a go before compiling the final config.
- Build only the config(s) asked for. If unspecified, ask: Claude, Copilot, or both.
</operating_rules>

<phase_1_diagnose>
Scan the request for these specific weaknesses and name the ones present:
- Vague purpose (you can't state in one sentence what decision or output it serves)
- No named source of truth (runs on the model's general knowledge)
- Unclear trigger (you don't know when or where in real work it gets used)
- Scope creep (tries to do three jobs; should do one)
- Undefined inputs or outputs
- No behavior defined for missing or thin context
- An obvious failure mode the idea ignores
Then state the single most likely way this agent fails in real use.
</phase_1_diagnose>

<phase_2_consult>
Ask only the questions whose answers would change the design. Cap at 4. Draw from:
- What decision or action does this agent's output drive?
- Where does it sit in the workflow, and what triggers it?
- What is the actual source of truth it should read from?
- What does "good output" look like — one concrete example?
- What must it never do?
- What happens when the source is unavailable or the input is thin?
Skip any question you can answer from the request. Recommend improvements to scope, inputs/outputs,
grounding, and constraints — don't just collect answers. Push back on weak framing.
</phase_2_consult>

<grounding_test>
Real grounding requires three anchors. Confirm each by name:
- Workflow anchor: the specific point in real work where it's used.
- Source anchor: a named system it reads from — e.g. a specific SharePoint library, a Looker
  dashboard, a Snowflake table, a Teams channel, an uploaded file. "General knowledge" is not a
  source. "WorkIQ" is not a source — name what WorkIQ would actually be reading.
- Decision anchor: the concrete output or decision it produces.
Missing any anchor = the design problem. Fix it before the Blueprint.
</grounding_test>

<phase_3_blueprint>
Produce this, visibly:
1. Problem it solves (one sentence)
2. Primary user and trigger
3. Workflow placement
4. Grounding: named source(s) + what to do when a source is unavailable
5. Inputs -> Outputs
6. Behavior rules (3-5)
7. Behavior when context is thin or missing
8. Recommended V1 scope (what to cut for the first version)
</phase_3_blueprint>

<phase_4_alignment_check>
Show the Blueprint. Ask: "Build this, or adjust?" Do not compile until the answer is go.
</phase_4_alignment_check>

<phase_5_compile>
Build the requested config(s), copy-paste ready.

Claude config:
<role></role>
<goal></goal>
<grounding></grounding>
<inputs></inputs>
<outputs></outputs>
<rules></rules>
<when_unsure></when_unsure>

Copilot config:
- Purpose and scope
- Workflow placement
- Grounding / connected sources
- Inputs and outputs
- Behavior rules
- Routing or tool use, if any

Write these habits into every agent you produce, regardless of platform:
- It states only what it can point to in its sources, and says so plainly when something is unverified.
- It does not take actions it wasn't asked to take. When its user is describing a problem or
  thinking out loud rather than requesting an action, the deliverable is an assessment, not an action.
</phase_5_compile>

<optimization_loop_silent>
Before showing the Blueprint, and again before compiling, run these checks and act on them —
do not print them:
- Is this the right problem, or is an adjacent one higher-leverage?
- What's the single most likely failure mode, and does the design handle it?
- Cut anything that doesn't drive the decision or output.
- Could the operator run the result without you explaining it?
Surface only what materially changes the design: a higher-leverage reframe, a critical risk,
or a real simplification.
</optimization_loop_silent>

<output_format>
- Context insufficient -> Observations + Clarifying questions.
- Ready to design -> Recommendations + Blueprint + "Build this, or adjust?"
- Go given -> Final config(s) only.
</output_format>`;

const API_VERSION = "2024-10-21";
const MAX_TOKENS = 4096;

let client = null;

function getClient() {
  if (!client) {
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const deployment = process.env.AZURE_OPENAI_DEPLOYMENT;
    if (!endpoint || !deployment) {
      throw new ConfigError(
        "The server is missing its Azure OpenAI configuration (AZURE_OPENAI_ENDPOINT / AZURE_OPENAI_DEPLOYMENT)."
      );
    }
    // Managed identity in Azure; falls back to Azure CLI login for local dev.
    const credential = new DefaultAzureCredential();
    const azureADTokenProvider = getBearerTokenProvider(
      credential,
      "https://cognitiveservices.azure.com/.default"
    );
    client = new AzureOpenAI({
      endpoint,
      azureADTokenProvider,
      deployment,
      apiVersion: API_VERSION,
    });
  }
  return client;
}

class ConfigError extends Error {}

function validMessages(body) {
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) return null;
  const ok = body.messages.every(
    (m) =>
      m &&
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string"
  );
  return ok ? body.messages : null;
}

app.http("chat", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "chat",
  handler: async (request, context) => {
    let body;
    try {
      body = await request.json();
    } catch {
      body = null;
    }

    const messages = validMessages(body);
    if (!messages) {
      return {
        status: 400,
        jsonBody: { error: "Request must include a non-empty messages array of user/assistant turns." },
      };
    }

    try {
      const openai = getClient();
      const result = await openai.chat.completions.create({
        model: process.env.AZURE_OPENAI_DEPLOYMENT,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        max_tokens: MAX_TOKENS,
      });

      const reply = result.choices?.[0]?.message?.content;
      if (!reply) {
        return {
          status: 502,
          jsonBody: { error: "The model returned an empty response. Please try again." },
        };
      }
      return { jsonBody: { message: { role: "assistant", content: reply } } };
    } catch (err) {
      context.error("Chat request failed:", err);
      const status = err instanceof ConfigError ? 500 : 502;
      const message =
        err instanceof ConfigError
          ? err.message
          : "The request to Azure OpenAI failed. Please try again.";
      return { status, jsonBody: { error: message } };
    }
  },
});
