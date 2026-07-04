import React, { useState } from "react";
import { SECTORS } from "../services/cityEngine";
import { Plus, Trash2, Power, Terminal, BellRing, Cpu } from "lucide-react";

export default function AutomationView({ rules, alerts, onAddRule, onDeleteRule, onToggleRule, onClearAlerts }) {
  const [name, setName] = useState("");
  const [sectorId, setSectorId] = useState("0"); // 0 means all
  const [metric, setMetric] = useState("aqi");
  const [operator, setOperator] = useState(">");
  const [threshold, setThreshold] = useState("");
  const [action, setAction] = useState("notify_admin");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !threshold) return;

    const newRule = {
      id: Date.now(),
      name,
      sectorId: parseInt(sectorId),
      metric,
      operator,
      threshold: parseFloat(threshold),
      action,
      active: true,
    };

    onAddRule(newRule);
    setName("");
    setThreshold("");
  };

  const getMetricLabel = (val) => {
    if (val === "aqi") return "Air Quality Index";
    if (val === "congestion") return "Traffic Congestion (%)";
    if (val === "carbon") return "Carbon Emission (t/h)";
    if (val === "temp") return "Temperature (°C)";
    if (val === "noise") return "Noise (dB)";
    return val;
  };

  return (
    <div className="animate-fade-in" style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: "24px", padding: "8px" }}>
      {/* Rule Builder Panel (Left) */}
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="glass-panel glowing" style={{ padding: "24px" }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: "700", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <Cpu size={18} color="var(--accent-cyan)" />
            Add Dispatch Trigger
          </h2>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Rule Name */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600" }}>Rule Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sector 3 Toxic Smog Warning"
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  background: "rgba(6, 9, 17, 0.5)",
                  color: "#fff",
                  fontSize: "0.85rem",
                  outline: "none"
                }}
                required
              />
            </div>

            {/* Target Sector */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600" }}>Target Sector</label>
              <select
                value={sectorId}
                onChange={(e) => setSectorId(e.target.value)}
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  background: "rgba(6, 9, 17, 0.9)",
                  color: "#fff",
                  fontSize: "0.85rem",
                  outline: "none"
                }}
              >
                <option value="0">Global (All Sectors)</option>
                {Object.values(SECTORS).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Metric and Operator Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "10px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600" }}>Condition Metric</label>
                <select
                  value={metric}
                  onChange={(e) => setMetric(e.target.value)}
                  style={{
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    background: "rgba(6, 9, 17, 0.9)",
                    color: "#fff",
                    fontSize: "0.85rem",
                    outline: "none"
                  }}
                >
                  <option value="aqi">Air Quality Index</option>
                  <option value="congestion">Traffic Congestion (%)</option>
                  <option value="carbon">Carbon Output</option>
                  <option value="temp">Temperature (°C)</option>
                  <option value="noise">Noise Level (dB)</option>
                </select>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600" }}>Operator</label>
                <select
                  value={operator}
                  onChange={(e) => setOperator(e.target.value)}
                  style={{
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    background: "rgba(6, 9, 17, 0.9)",
                    color: "#fff",
                    fontSize: "0.85rem",
                    outline: "none"
                  }}
                >
                  <option value=">">&gt;</option>
                  <option value="<">&lt;</option>
                  <option value="=">=</option>
                </select>
              </div>
            </div>

            {/* Threshold Value */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600" }}>Threshold Threshold</label>
              <input
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder="e.g. 150"
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  background: "rgba(6, 9, 17, 0.5)",
                  color: "#fff",
                  fontSize: "0.85rem",
                  outline: "none"
                }}
                required
              />
            </div>

            {/* Automated Dispatch Action */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600" }}>Dispatch Response Action</label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  background: "rgba(6, 9, 17, 0.9)",
                  color: "#fff",
                  fontSize: "0.85rem",
                  outline: "none"
                }}
              >
                <option value="notify_admin">📣 Notify Admin Center</option>
                <option value="reroute_traffic">🚦 Adjust Traffic Lights & Reroute</option>
                <option value="activate_sprinklers">💧 Trigger Cool-down Sprinklers</option>
                <option value="adjust_hvac">⚙️ HVAC Optimization Override</option>
              </select>
            </div>

            <button type="submit" className="glow-button" style={{ justifyContent: "center", marginTop: "10px" }}>
              <Plus size={16} />
              Register Automation Trigger
            </button>
          </form>
        </div>
      </div>

      {/* Rules Registry & Live Log Console (Right) */}
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* Rules List Panel */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <h3 style={{ fontSize: "1.05rem", marginBottom: "16px" }}>Trigger Registry</h3>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {rules.map((rule) => (
              <div
                key={rule.id}
                style={{
                  padding: "16px",
                  borderRadius: "10px",
                  border: "1px solid rgba(255, 255, 255, 0.05)",
                  background: rule.active ? "rgba(255, 255, 255, 0.01)" : "rgba(255, 255, 255, 0.002)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  opacity: rule.active ? 1 : 0.6
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span style={{ fontWeight: "700", fontSize: "0.9rem", color: rule.active ? "#fff" : "var(--text-secondary)" }}>
                    {rule.name}
                  </span>
                  
                  <div style={{ display: "flex", gap: "12px", fontSize: "0.75rem", color: "var(--text-muted)", flexWrap: "wrap" }}>
                    <span>Sector: **{rule.sectorId === 0 ? "Global" : SECTORS[rule.sectorId].name}**</span>
                    <span>Condition: **{getMetricLabel(rule.metric)} {rule.operator} {rule.threshold}**</span>
                    <span>Action: **{rule.action.toUpperCase()}**</span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <button
                    onClick={() => onToggleRule(rule.id)}
                    style={{
                      background: "none",
                      border: "none",
                      color: rule.active ? "var(--accent-emerald)" : "var(--text-muted)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      padding: "6px"
                    }}
                    title={rule.active ? "Deactivate Rule" : "Activate Rule"}
                  >
                    <Power size={18} />
                  </button>

                  <button
                    onClick={() => onDeleteRule(rule.id)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--accent-red)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      padding: "6px"
                    }}
                    title="Delete Rule"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live System Logging Console */}
        <div className="glass-panel" style={{ padding: "24px", flex: 1, display: "flex", flexDirection: "column", minHeight: "300px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ fontSize: "1.05rem", display: "flex", alignItems: "center", gap: "8px" }}>
              <Terminal size={18} color="var(--accent-cyan)" />
              Automation Dispatch Command Console
            </h3>
            
            {alerts.length > 0 && (
              <button
                onClick={onClearAlerts}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                  fontSize: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px"
                }}
              >
                <Trash2 size={12} />
                Clear Console
              </button>
            )}
          </div>

          <div
            style={{
              flex: 1,
              background: "rgba(6, 9, 17, 0.85)",
              border: "1px solid rgba(255, 255, 255, 0.05)",
              borderRadius: "8px",
              padding: "16px",
              fontFamily: "monospace",
              fontSize: "0.75rem",
              color: "var(--text-secondary)",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              lineHeight: "1.4"
            }}
          >
            {alerts.length === 0 ? (
              <div style={{ height: "100%", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
                [ SYSTEM CONSOLE IDLE - LISTENING FOR TELEMETRY EVENTS ]
              </div>
            ) : (
              alerts.map((a) => (
                <div key={a.id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.02)", paddingBottom: "4px" }}>
                  <span style={{ color: "var(--text-muted)" }}>[{a.timestamp}]</span>{" "}
                  <span style={{ color: "var(--accent-cyan)" }}>[TRIGGERED]</span>{" "}
                  <span style={{ color: "#fff", fontWeight: "600" }}>{a.ruleName}</span> in{" "}
                  <span style={{ color: "var(--accent-blue)" }}>{a.sectorName}</span>:{" "}
                  <span style={{ color: "var(--text-primary)" }}>
                    {getMetricLabel(a.metric)} = **{a.value}** (exceeded threshold {a.threshold})
                  </span>
                  <br />
                  <span style={{ color: "var(--text-muted)", paddingLeft: "76px" }}>└─ </span>
                  <span style={{ color: "var(--accent-emerald)", fontWeight: "600" }}>
                    [EXECUTE ACTION] : {a.action === "notify_admin" && `Notify Command Center dispatch: "System alert flagged."`}
                    {a.action === "reroute_traffic" && `Modifying traffic light loops. Rerouting vehicles away from ${a.sectorName}.`}
                    {a.action === "activate_sprinklers" && `Activating canopy cooling sprinklers in ${a.sectorName}.`}
                    {a.action === "adjust_hvac" && `Sending command override to municipal grid HVAC clusters.`}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
