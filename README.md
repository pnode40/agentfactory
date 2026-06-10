# Agent Factory

A single-page chat app for designing AI agents. You describe a rough agent idea; the app walks
you through a consultative workflow (diagnose → consult → blueprint → confirm → compile) and
produces ready-to-paste agent configurations for Claude and/or Microsoft Copilot.

**Engine:** the app's only runtime engine is **Azure OpenAI**, called through a single Azure
Function. The Claude/Copilot configs it produces are plain text output — the app never calls
Claude or Copilot.

## Structure

- `/` — React + Vite + Tailwind single-page front end
- `/api` — one Azure Function (`POST /api/chat`) that proxies the conversation to Azure OpenAI
- `staticwebapp.config.json` — Azure Static Web Apps configuration
- `.github/workflows/azure-static-web-apps.yml` — build-and-deploy workflow

## How it works

The front end keeps the transcript in memory and POSTs the full message history to `/api/chat`.
The Function prepends the embedded system prompt, calls Azure OpenAI Chat Completions
(`max_tokens: 4096`), and returns the assistant reply. No database, no auth, no key storage —
the Function authenticates to Azure OpenAI with a managed identity via `DefaultAzureCredential`.

## Deployment

Deploys from this repo to **Azure Static Web Apps** (front end) plus a **linked standalone
Azure Functions app** (API). A linked Functions app is used because SWA's built-in managed
functions do not support managed identities.

Setup:

1. Create a Static Web App (Standard plan, required for linked backends) pointed at this repo.
2. Create a Node 20 Azure Functions app, enable its system-assigned managed identity, and grant
   that identity the **Cognitive Services OpenAI User** role on your Azure OpenAI resource.
3. Link the Functions app to the Static Web App (Portal → Static Web App → APIs → Link).
4. Add Functions app settings:
   - `AZURE_OPENAI_ENDPOINT` — your Azure OpenAI resource endpoint
   - `AZURE_OPENAI_DEPLOYMENT` — your chat model deployment name
5. Add repo secrets/variables used by the workflow:
   - `AZURE_STATIC_WEB_APPS_API_TOKEN` (secret)
   - `AZURE_FUNCTIONAPP_PUBLISH_PROFILE` (secret)
   - `AZURE_FUNCTIONAPP_NAME` (variable)

## Local development

```bash
# API (requires Azure Functions Core Tools and an `az login` session;
# DefaultAzureCredential falls back to your Azure CLI login)
cd api
npm install
AZURE_OPENAI_ENDPOINT=https://<resource>.openai.azure.com \
AZURE_OPENAI_DEPLOYMENT=<deployment> \
func start

# Front end (proxies /api to localhost:7071)
npm install
npm run dev
```
