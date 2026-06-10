import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

let downloadCounter = 0;

function CodeBlock({ children }) {
  const [copied, setCopied] = useState(false);
  const text = extractText(children).replace(/\n$/, "");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable; button simply has no effect */
    }
  };

  const download = () => {
    downloadCounter += 1;
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agent-config-${downloadCounter}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
      <div className="flex items-center justify-end gap-2 border-b border-slate-200 bg-slate-100 px-3 py-1.5">
        <button
          onClick={copy}
          className="rounded px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
        >
          {copied ? "Copied" : "Copy"}
        </button>
        <button
          onClick={download}
          className="rounded px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
        >
          Download as .md
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-xs leading-relaxed text-slate-800">
        <code>{text}</code>
      </pre>
    </div>
  );
}

function extractText(node) {
  if (node == null || node === false) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node.props && node.props.children) return extractText(node.props.children);
  return "";
}

const markdownComponents = {
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
  code: ({ children, className }) => (
    <code className={className ?? "rounded bg-slate-100 px-1 py-0.5 text-[0.85em]"}>
      {children}
    </code>
  ),
};

function AssistantMessage({ content }) {
  return (
    <div className="prose prose-sm prose-slate max-w-none [&_h1]:text-lg [&_h2]:text-base [&_h3]:text-sm [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5">
      <ReactMarkdown components={markdownComponents}>{content}</ReactMarkdown>
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        /* non-JSON response; handled below */
      }

      if (!res.ok) {
        throw new Error(data?.error || `The server returned an error (HTTP ${res.status}).`);
      }
      const reply = data?.message?.content;
      if (!reply) {
        throw new Error("The model returned an empty response. Please try again.");
      }
      setMessages([...nextMessages, { role: "assistant", content: reply }]);
    } catch (err) {
      setError(err.message || "Something went wrong sending your message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const newSession = () => {
    setMessages([]);
    setInput("");
    setError(null);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="flex h-screen flex-col bg-white text-slate-900">
      <header className="flex items-center justify-between border-b border-slate-200 px-6 py-3">
        <h1 className="text-base font-semibold">Agent Factory</h1>
        <button
          onClick={newSession}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          New session
        </button>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6">
          {messages.length === 0 && !loading && (
            <p className="mt-16 text-center text-sm text-slate-500">
              Describe the agent you have in mind. We&rsquo;ll sharpen the idea together, agree on a
              blueprint, and compile a ready-to-paste configuration.
            </p>
          )}

          <div className="space-y-4">
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-slate-900 px-4 py-2.5 text-sm text-white">
                    {m.content}
                  </div>
                </div>
              ) : (
                <div key={i} className="flex justify-start">
                  <div className="max-w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm">
                    <AssistantMessage content={m.content} />
                  </div>
                </div>
              )
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" />
                    Thinking…
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>
          <div ref={bottomRef} />
        </div>
      </main>

      <footer className="border-t border-slate-200 px-4 py-3">
        <div className="mx-auto flex max-w-3xl items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={2}
            placeholder="Describe your agent idea…"
            className="flex-1 resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </footer>
    </div>
  );
}
