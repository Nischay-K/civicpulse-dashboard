import React, { useState, useEffect } from "react";
import { runMultiYearSimulation } from "../services/cityEngine";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { HelpCircle, Sparkles, CheckCircle, Info } from "lucide-react";

export default function ScenarioPlannerView({ telemetry, policies, onUpdatePolicies }) {
  const [localPolicies, setLocalPolicies] = useState({
    speedLimit: 50,
    evTransit: 10,
    greenSpace: 5,
    wasteMandate: 20,
  });

  const [simulationData, setSimulationData] = useState([]);

  // Load policies from parent on mount
  useEffect(() => {
    if (policies) {
      setLocalPolicies(policies);
    }
  }, [policies]);

  // Run simulation whenever policies change
  useEffect(() => {
    const results = runMultiYearSimulation(localPolicies, telemetry);
    setSimulationData(results);
  }, [localPolicies, telemetry]);

  const handleSliderChange = (key, value) => {
    const updated = { ...localPolicies, [key]: value };
    setLocalPolicies(updated);
  };

  const handleApplyPolicies = () => {
    onUpdatePolicies(localPolicies);
  };

  const policyDescriptions = [
    {
      id: "evTransit",
      name: "EV Transit Fleet",
      symbol: "🚌",
      min: 0,
      max: 100,
      unit: "%",
      color: "var(--accent-cyan)",
      desc: "Electrification ratio of public transport and municipal fleets. High ratios drastically lower carbon footprint and urban noise."
    },
    {
      id: "greenSpace",
      name: "Green Space Ratio",
      symbol: "🌳",
      min: 0,
      max: 50,
      unit: "%",
      color: "var(--accent-emerald)",
      desc: "City surface area dedicated to parks, rooftop gardens, and trees. Captures carbon, reduces thermal heat islands, and improves AQI."
    },
    {
      id: "speedLimit",
      name: "Core Speed Limit",
      symbol: "⚡",
      min: 20,
      max: 70,
      unit: " mph",
      color: "var(--accent-blue)",
      desc: "Maximum speed limits on urban arterials. Lower speeds improve safety, smooth traffic flow, and reduce engine noise."
    },
    {
      id: "wasteMandate",
      name: "Waste Mandate",
      symbol: "♻️",
      min: 0,
      max: 100,
      unit: "%",
      color: "var(--accent-orange)",
      desc: "Commercial recycling and smart waste compliance mandates. Saves grid energy load and improves suburban clean metrics."
    }
  ];

  return (
    <div className="animate-fade-in" style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: "24px", padding: "8px" }}>
      {/* Policy Control Board (Left) */}
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="glass-panel glowing" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <h2 style={{ fontSize: "1.2rem", fontWeight: "700" }}>Policy Control Board</h2>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "4px" }}>
              Configure municipal policy levels to run simulations
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "20px", marginTop: "8px" }}>
            {policyDescriptions.map((policy) => (
              <div key={policy.id} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#fff", display: "flex", alignItems: "center", gap: "6px" }}>
                    <span>{policy.symbol}</span>
                    {policy.name}
                  </span>
                  <span style={{ fontSize: "0.85rem", fontWeight: "700", color: policy.color }}>
                    {localPolicies[policy.id]}{policy.unit}
                  </span>
                </div>
                
                <input
                  type="range"
                  min={policy.min}
                  max={policy.max}
                  value={localPolicies[policy.id]}
                  onChange={(e) => handleSliderChange(policy.id, parseInt(e.target.value))}
                  style={{
                    accentColor: policy.color,
                  }}
                />
              </div>
            ))}
          </div>

          <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <button
              onClick={handleApplyPolicies}
              className="glow-button"
              style={{
                width: "100%",
                justifyContent: "center",
                gap: "8px"
              }}
            >
              <CheckCircle size={16} />
              Deploy Policy Configurations
            </button>
            <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", textAlign: "center" }}>
              Applies policies to the live simulated sensors in real-time.
            </span>
          </div>
        </div>

        {/* Policy Impact Guide card */}
        <div className="glass-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <h3 style={{ fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "6px" }}>
            <Info size={16} color="var(--accent-cyan)" />
            Simulation Guidelines
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: "1.4" }}>
            <p>
              🚦 Lowering speed limits to **30-40 mph** increases city-wide congestion flow smooth-factors, avoiding high-congestion gridlock triggers.
            </p>
            <p>
              🌳 Increasing Green Space to **25%** or higher will offset high air pollution ratings in the Industrial Zone.
            </p>
          </div>
        </div>
      </div>

      {/* Simulation Predictions Charts (Right) */}
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* Forecast Header */}
        <div
          className="glass-panel"
          style={{
            padding: "20px 24px",
            background: "rgba(13, 20, 35, 0.4)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <div>
            <h2 style={{ fontSize: "1.2rem", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
              <Sparkles size={18} color="var(--accent-cyan)" />
              Policy Forecast Projections (2026 - 2031)
            </h2>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "4px" }}>
              Heuristic modeling predicting city-wide metrics based on selected sliders
            </p>
          </div>
        </div>

        {/* Projections Chart Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
          {/* Chart 1: Carbon Footprint Forecast */}
          <div className="glass-panel" style={{ padding: "24px" }}>
            <h3 style={{ fontSize: "0.95rem", marginBottom: "16px" }}>🌿 Carbon Footprint Projection (Tons/Hour)</h3>
            <div style={{ width: "100%", height: "240px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={simulationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="year" stroke="var(--text-muted)" style={{ fontSize: "0.75rem" }} />
                  <YAxis stroke="var(--text-muted)" style={{ fontSize: "0.75rem" }} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(13, 20, 35, 0.95)",
                      border: "1px solid var(--border-glass)",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                  />
                  <Line type="monotone" dataKey="carbon" stroke="var(--accent-emerald)" strokeWidth={2} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Utility Load Forecast */}
          <div className="glass-panel" style={{ padding: "24px" }}>
            <h3 style={{ fontSize: "0.95rem", marginBottom: "16px" }}>⚡ Total Utility Load Projection (MWh)</h3>
            <div style={{ width: "100%", height: "240px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={simulationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="year" stroke="var(--text-muted)" style={{ fontSize: "0.75rem" }} />
                  <YAxis stroke="var(--text-muted)" style={{ fontSize: "0.75rem" }} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(13, 20, 35, 0.95)",
                      border: "1px solid var(--border-glass)",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                  />
                  <Line type="monotone" dataKey="energy" stroke="var(--accent-orange)" strokeWidth={2} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: AQI & Congestion Forecast */}
          <div className="glass-panel" style={{ padding: "24px", gridColumn: "span 2" }}>
            <h3 style={{ fontSize: "0.95rem", marginBottom: "16px" }}>💨 AQI and 🚗 Congestion Index Forecasts</h3>
            <div style={{ width: "100%", height: "240px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={simulationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="year" stroke="var(--text-muted)" style={{ fontSize: "0.75rem" }} />
                  <YAxis stroke="var(--text-muted)" style={{ fontSize: "0.75rem" }} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(13, 20, 35, 0.95)",
                      border: "1px solid var(--border-glass)",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                  />
                  <Legend style={{ fontSize: "0.8rem" }} />
                  <Line type="monotone" dataKey="aqi" name="Average AQI" stroke="var(--accent-cyan)" strokeWidth={2} />
                  <Line type="monotone" dataKey="congestion" name="Average Congestion (%)" stroke="var(--accent-blue)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
