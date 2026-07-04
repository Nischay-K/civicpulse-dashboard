import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, X, Bot, AlertTriangle, Activity, HelpCircle, Loader2 } from "lucide-react";
import { askCivicPulseAgent } from "../services/geminiService";

// A light-weight JSX Markdown and Table renderer to display rich AI responses
function RichMarkdown({ content }) {
  if (!content) return null;

  // Split into lines to parse structural markdown elements (headers, lists, tables)
  const lines = content.split("\n");
  const elements = [];
  
  let keyIndex = 0;
  let inList = false;
  let listItems = [];
  
  let inTable = false;
  let tableHeaders = [];
  let tableRows = [];

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`list-${keyIndex++}`} style={{ paddingLeft: "20px", margin: "8px 0", display: "flex", flexDirection: "column", gap: "6px" }}>
          {listItems.map((item, idx) => (
            <li key={idx} style={{ fontSize: "0.88rem", color: "var(--text-primary)" }}>{item}</li>
          ))}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  const flushTable = () => {
    if (tableHeaders.length > 0 || tableRows.length > 0) {
      elements.push(
        <div key={`table-wrapper-${keyIndex++}`} style={{ overflowX: "auto", margin: "12px 0", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.06)" }}>
          <table className="glass-table" style={{ marginTop: 0, width: "100%" }}>
            {tableHeaders.length > 0 && (
              <thead>
                <tr>
                  {tableHeaders.map((h, idx) => (
                    <th key={idx} style={{ padding: "8px 12px", fontSize: "0.75rem" }}>{h}</th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {tableRows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} style={{ padding: "8px 12px", fontSize: "0.8rem" }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableHeaders = [];
      tableRows = [];
      inTable = false;
    }
  };

  const inlineParse = (text) => {
    // Basic regex parser for bold text (**bold**)
    const parts = [];
    let remaining = text;
    let boldRegex = /\*\*(.*?)\*\*/g;
    let match;
    let lastIndex = 0;

    // Reset regex index
    boldRegex.lastIndex = 0;

    while ((match = boldRegex.exec(remaining)) !== null) {
      const preceding = remaining.substring(lastIndex, match.index);
      if (preceding) parts.push(preceding);
      parts.push(<strong key={`b-${match.index}`} style={{ color: "var(--accent-cyan)", fontWeight: "600" }}>{match[1]}</strong>);
      lastIndex = boldRegex.lastIndex;
    }

    const tail = remaining.substring(lastIndex);
    if (tail) parts.push(tail);

    return parts.length > 0 ? parts : remaining;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // 1. Table Handling
    if (line.startsWith("|")) {
      flushList(); // list must close if open
      inTable = true;
      
      const cells = line.split("|").map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      
      // Check if it is a separator line e.g., |:---|:---:|
      if (line.includes("---")) {
        continue;
      }
      
      if (tableHeaders.length === 0 && tableRows.length === 0) {
        tableHeaders = cells.map(c => inlineParse(c));
      } else {
        tableRows.push(cells.map(c => inlineParse(c)));
      }
      continue;
    } else if (inTable) {
      flushTable();
    }

    // 2. Headings
    if (line.startsWith("###")) {
      flushList();
      elements.push(
        <h4 key={`h3-${keyIndex++}`} style={{ fontSize: "1.05rem", color: "#fff", margin: "16px 0 8px", borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: "4px" }}>
          {inlineParse(line.replace("###", "").trim())}
        </h4>
      );
      continue;
    } else if (line.startsWith("##")) {
      flushList();
      elements.push(
        <h3 key={`h2-${keyIndex++}`} style={{ fontSize: "1.2rem", color: "var(--accent-cyan)", margin: "20px 0 10px" }}>
          {inlineParse(line.replace("##", "").trim())}
        </h3>
      );
      continue;
    } else if (line.startsWith("#")) {
      flushList();
      elements.push(
        <h2 key={`h1-${keyIndex++}`} style={{ fontSize: "1.3rem", color: "#fff", margin: "24px 0 12px" }}>
          {inlineParse(line.replace("#", "").trim())}
        </h2>
      );
      continue;
    }

    // 3. Bullet list items
    if (line.startsWith("* ") || line.startsWith("- ")) {
      inList = true;
      listItems.push(inlineParse(line.substring(2)));
      continue;
    } else if (inList) {
      flushList();
    }

    // 4. Plain paragraphs
    if (line !== "") {
      elements.push(
        <p key={`p-${keyIndex++}`} style={{ fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: "1.5", margin: "8px 0" }}>
          {inlineParse(line)}
        </p>
      );
    }
  }

  // Flush remaining open items
  flushList();
  flushTable();

  return <div style={{ display: "flex", flexDirection: "column" }}>{elements}</div>;
}

export default function AIChatDrawer({ context, apiKey }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "agent",
      text: "Hello! I am CivicPulse AI, your Decision Intelligence assistant. Ask me to run anomaly audits, analyze carbon footprint impact, check mobility congestion, or evaluate active alerts."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  
  const chatEndRef = useRef(null);

  const quickPrompts = [
    { text: "Run anomaly audit", query: "Are there any anomalies in the system?" },
    { text: "Analyze carbon footprint", query: "What is our carbon footprint and environmental impact?" },
    { text: "Check traffic flow", query: "Show me a traffic congestion assessment for our sectors." },
    { text: "Incident summary", query: "Summarize active public safety incidents." }
  ];

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    if (!textToSend.trim()) return;

    const userMessage = { sender: "user", text: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const responseText = await askCivicPulseAgent(textToSend, context, apiKey);
      setMessages(prev => [...prev, { sender: "agent", text: responseText }]);
    } catch (e) {
      setMessages(prev => [...prev, { sender: "agent", text: "❌ Error: Failed to contact the AI model. Check your network or API key." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))",
            color: "#060911",
            border: "none",
            boxShadow: "var(--shadow-glow-cyan), 0 4px 20px rgba(0,0,0,0.4)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 99,
            transition: "transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
          }}
          className="hover-scale-up"
          title="Open AI Intelligence Assistant"
        >
          <MessageSquare size={24} />
        </button>
      )}

      {/* Slide-out Drawer */}
      <div
        className="glass-panel"
        style={{
          position: "fixed",
          top: "16px",
          right: isOpen ? "16px" : "-420px",
          width: "380px",
          height: "calc(100vh - 32px)",
          borderRadius: "20px",
          zIndex: 999,
          display: "flex",
          flexDirection: "column",
          transition: "right 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
          boxShadow: "var(--shadow-glass)",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "rgba(13, 20, 35, 0.65)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "rgba(0, 242, 254, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-cyan)",
              }}
            >
              <Bot size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: "1rem", fontWeight: "600" }}>CivicPulse Agent</h3>
              <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                {apiKey ? "Gemini 2.5 Flash Online" : "Local Simulation Engine"}
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-secondary)",
              cursor: "pointer",
              padding: "4px",
              display: "flex",
              alignItems: "center",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Message Log */}
        <div
          style={{
            flex: 1,
            padding: "20px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            background: "rgba(6, 9, 17, 0.2)",
          }}
        >
          {messages.map((msg, index) => {
            const isUser = msg.sender === "user";
            return (
              <div
                key={index}
                style={{
                  display: "flex",
                  justifyContent: isUser ? "flex-end" : "flex-start",
                  animation: "fadeIn 0.2s ease-out",
                }}
              >
                <div
                  style={{
                    maxWidth: "85%",
                    padding: "12px 16px",
                    borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                    background: isUser ? "linear-gradient(135deg, rgba(0, 242, 254, 0.15), rgba(59, 130, 246, 0.15))" : "rgba(22, 33, 56, 0.6)",
                    border: isUser ? "1px solid rgba(0, 242, 254, 0.2)" : "1px solid rgba(255,255,255,0.05)",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                  }}
                >
                  {isUser ? (
                    <span style={{ fontSize: "0.88rem", color: "var(--text-primary)" }}>{msg.text}</span>
                  ) : (
                    <RichMarkdown content={msg.text} />
                  )}
                </div>
              </div>
            );
          })}
          
          {loading && (
            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <div
                style={{
                  padding: "12px 16px",
                  borderRadius: "16px 16px 16px 4px",
                  background: "rgba(22, 33, 56, 0.6)",
                  border: "1px solid rgba(255,255,255,0.05)",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  color: "var(--accent-cyan)",
                }}
              >
                <Loader2 size={16} className="animate-spin" style={{ animation: "spin 1.5s linear infinite" }} />
                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Analyzing city data...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Quick Prompts Panel */}
        {messages.length === 1 && (
          <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase" }}>
              Quick Investigations
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(p.query)}
                  style={{
                    padding: "8px",
                    borderRadius: "8px",
                    border: "1px solid rgba(255,255,255,0.05)",
                    background: "rgba(255,255,255,0.03)",
                    color: "var(--text-secondary)",
                    fontSize: "0.75rem",
                    textAlign: "left",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  className="hover-card"
                >
                  {p.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Bar */}
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
          style={{
            padding: "20px",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            background: "rgba(13, 20, 35, 0.65)",
            display: "flex",
            gap: "10px",
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about traffic, carbon, safety..."
            style={{
              flex: 1,
              padding: "10px 14px",
              borderRadius: "8px",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              background: "rgba(6, 9, 17, 0.5)",
              color: "#fff",
              fontSize: "0.85rem",
              outline: "none",
            }}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "8px",
              background: "var(--accent-cyan)",
              color: "#060911",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "transform 0.1s",
            }}
            title="Send Message"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </>
  );
}
