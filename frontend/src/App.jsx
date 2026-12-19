import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";
import JobMatch from "./JobMatch";

const SUGGESTIONS = [
  "Tell me about his projects",
  "What are his key skills?",
  "Does he have work experience?",
];

function App() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! Ask me anything about Kunal." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const [tab, setTab] = useState("chat");
  const [dark, setDark] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  function handleClear() {
    if (loading) return;
    setMessages([
      { role: "assistant", content: "Hi! Ask me anything about Kunal." },
    ]);
  }

  function handleCopy(text) {
    navigator.clipboard.writeText(text);
  }

  async function handleSend(question) {
    const text = (typeof question === "string" ? question : input).trim();
    if (!text || loading) return;

    const userMessage = { role: "user", content: text };
    const history = [...messages, userMessage];

    // show the user message + an empty assistant bubble
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          updated[updated.length - 1] = {
            ...last,
            content: last.content + chunk,
          };
          return updated;
        });
      }
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "assistant",
          content: "Sorry, something went wrong. Is the backend running?",
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="header">
        <span>Kunal's AI Portfolio</span>
        <div className="tabs">
          <button
            className={tab === "chat" ? "active" : ""}
            onClick={() => setTab("chat")}
          >
            Chat
          </button>
          <button
            className={tab === "match" ? "active" : ""}
            onClick={() => setTab("match")}
          >
            Job Match
          </button>
          {tab === "chat" && <button onClick={handleClear}>Clear</button>}
          <button onClick={() => setDark(!dark)}>
            {dark ? "Light" : "Dark"}
          </button>
        </div>
      </header>

      {tab === "chat" ? (
        <>
          <div className="chat">
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.role}`}>
                {m.role === "assistant" && !m.content && loading ? (
                  <span className="typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                ) : m.role === "assistant" ? (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      a: ({ node, ...props }) => (
                        <a {...props} target="_blank" rel="noreferrer" />
                      ),
                    }}
                  >
                    {m.content}
                  </ReactMarkdown>
                ) : (
                  m.content
                )}

                {m.role === "assistant" && m.content && i > 0 && (
                  <button
                    className="copy-btn"
                    onClick={() => handleCopy(m.content)}
                  >
                    Copy
                  </button>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="suggestions">
                {SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSend(q)}
                    disabled={loading}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <div className="input-bar">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend();
              }}
              placeholder="Ask about Kunal..."
              disabled={loading}
            />
            <button onClick={() => handleSend()} disabled={loading}>
              {loading ? "..." : "Send"}
            </button>
          </div>
        </>
      ) : (
        <JobMatch />
      )}
    </div>
  );
}

export default App;