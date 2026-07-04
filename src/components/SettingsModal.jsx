import React, { useState, useEffect } from "react";
import { X, Key, ShieldCheck, Eye, EyeOff } from "lucide-react";

export default function SettingsModal({ isOpen, onClose, apiKey, onSaveKey }) {
  const [keyInput, setKeyInput] = useState("");
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (apiKey) {
      setKeyInput(apiKey);
    } else {
      setKeyInput("");
    }
  }, [apiKey, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSaveKey(keyInput);
    onClose();
  };

  const handleClear = () => {
    onSaveKey("");
    setKeyInput("");
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(3, 5, 10, 0.75)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        animation: "fadeIn 0.2s ease-out",
      }}
    >
      <div
        className="glass-panel glowing"
        style={{
          width: "480px",
          padding: "32px",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: "24px",
          animation: "slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            background: "none",
            border: "none",
            color: "var(--text-secondary)",
            cursor: "pointer",
            padding: "4px",
          }}
        >
          <X size={18} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              background: "rgba(0, 242, 254, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--accent-cyan)",
            }}
          >
            <Key size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: "1.3rem", fontWeight: "700" }}>System Configuration</h2>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Manage API keys and developer parameters</p>
          </div>
        </div>

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--text-primary)" }}>
              Google Gemini API Key
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showKey ? "text" : "password"}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                style={{
                  width: "100%",
                  padding: "12px 48px 12px 16px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  background: "rgba(6, 9, 17, 0.6)",
                  color: "#fff",
                  fontFamily: "monospace",
                  fontSize: "0.9rem",
                  outline: "none",
                  transition: "border-color 0.2s",
                }}
                className="input-focus-cyan"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", lineHeight: "1.4" }}>
              Your API key is saved directly in your browser's local storage and is never uploaded.
            </span>
          </div>

          <div
            style={{
              padding: "12px 16px",
              borderRadius: "8px",
              background: "rgba(16, 185, 129, 0.05)",
              border: "1px solid rgba(16, 185, 129, 0.15)",
              display: "flex",
              gap: "10px",
              alignItems: "flex-start",
            }}
          >
            <ShieldCheck size={18} color="var(--accent-emerald)" style={{ flexShrink: 0, marginTop: "2px" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <span style={{ fontSize: "0.8rem", fontWeight: "600", color: "var(--accent-emerald)" }}>
                Local Sandboxed Mode Active
              </span>
              <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: "1.3" }}>
                If left blank, CivicPulse runs in high-fidelity mock mode using built-in analytical logic.
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
            {apiKey && (
              <button
                type="button"
                onClick={handleClear}
                style={{
                  flex: 1,
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  background: "rgba(239, 68, 68, 0.08)",
                  color: "var(--accent-red)",
                  fontWeight: "600",
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                Disconnect Key
              </button>
            )}
            
            <button
              type="submit"
              className="glow-button"
              style={{
                flex: apiKey ? 1 : 2,
                justifyContent: "center",
                padding: "12px",
              }}
            >
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
