import React from "react";
import { LayoutDashboard, Map, Sliders, Cpu, Play, Pause, Settings, RefreshCw, AlertTriangle } from "lucide-react";

export default function Sidebar({
  activeTab,
  setActiveTab,
  hour,
  isPlaying,
  setIsPlaying,
  onStepSim,
  activeAlertCount,
  setSettingsOpen,
}) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "map", label: "Geo-Spatial Map", icon: Map },
    { id: "planner", label: "Scenario Planner", icon: Sliders },
    { id: "automation", label: "Automation", icon: Cpu },
  ];

  return (
    <aside
      className="glass-panel"
      style={{
        width: "260px",
        height: "calc(100vh - 32px)",
        margin: "16px 0 16px 16px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "24px 16px",
        borderRadius: "20px",
        flexShrink: 0,
      }}
    >
      <div>
        {/* Brand Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "36px", paddingLeft: "8px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              background: "linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "var(--shadow-glow-cyan)",
            }}
          >
            <Cpu size={20} color="#060911" />
          </div>
          <div>
            <h2 style={{ fontSize: "1.2rem", fontWeight: "700", letterSpacing: "0.5px" }}>CivicPulse</h2>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "500", textTransform: "uppercase" }}>
              Decision Intelligence
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "12px 16px",
                  borderRadius: "12px",
                  border: "none",
                  background: isActive ? "rgba(0, 242, 254, 0.08)" : "transparent",
                  color: isActive ? "var(--accent-cyan)" : "var(--text-secondary)",
                  cursor: "pointer",
                  fontSize: "0.95rem",
                  fontWeight: isActive ? "600" : "500",
                  textAlign: "left",
                  transition: "all 0.2s ease",
                  borderLeft: isActive ? "3px solid var(--accent-cyan)" : "3px solid transparent",
                }}
                className={isActive ? "" : "hover-sidebar-item"}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.id === "automation" && activeAlertCount > 0 && (
                  <span
                    style={{
                      marginLeft: "auto",
                      background: "var(--accent-red)",
                      color: "#fff",
                      fontSize: "0.7rem",
                      padding: "2px 6px",
                      borderRadius: "10px",
                      fontWeight: "700",
                      display: "flex",
                      alignItems: "center",
                      gap: "2px",
                    }}
                  >
                    <AlertTriangle size={10} />
                    {activeAlertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / Controls */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {/* Simulation Ticker Box */}
        <div
          className="glass-panel"
          style={{
            padding: "16px",
            borderRadius: "12px",
            background: "rgba(6, 9, 17, 0.4)",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Telemetry Feed</span>
            <span
              className={`badge ${isPlaying ? "emerald" : "orange"}`}
              style={{ padding: "2px 6px", fontSize: "0.65rem" }}
            >
              {isPlaying ? "ACTIVE" : "PAUSED"}
            </span>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: "1.4rem", fontWeight: "700", fontFamily: "var(--font-display)" }}>
              {hour.toString().padStart(2, "0")}:00
            </span>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Sim Hour</span>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.05)",
                background: "rgba(255,255,255,0.05)",
                color: "var(--text-primary)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                fontSize: "0.8rem",
              }}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              {isPlaying ? "Pause" : "Start"}
            </button>
            
            <button
              onClick={onStepSim}
              disabled={isPlaying}
              style={{
                padding: "8px 12px",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.05)",
                background: isPlaying ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.05)",
                color: isPlaying ? "var(--text-muted)" : "var(--text-primary)",
                cursor: isPlaying ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Step Simulation Hour"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* User Gear Settings */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "12px",
            borderTop: "1px solid rgba(255, 255, 255, 0.05)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.8rem",
                fontWeight: "bold",
                color: "var(--accent-cyan)",
              }}
            >
              U
            </div>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Administrator</span>
          </div>

          <button
            onClick={() => setSettingsOpen(true)}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-secondary)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "4px",
              borderRadius: "4px",
            }}
            className="hover-gear"
            title="API Key Configuration"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}
