import React from "react";
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Wind, Car, Leaf, Zap, AlertTriangle, ChevronRight, Activity } from "lucide-react";

export default function DashboardView({ telemetry, historyData, alerts, incidents, onSelectTab }) {
  // 1. Calculate Average City KPIs
  const sectors = Object.values(telemetry);
  const sectorCount = sectors.length;
  
  let totalCongestion = 0;
  let totalAqi = 0;
  let totalCarbon = 0;
  let totalEnergy = 0;

  sectors.forEach((s) => {
    totalCongestion += s.congestion;
    totalAqi += s.aqi;
    totalCarbon += s.carbon;
    totalEnergy += s.energy;
  });

  const avgCongestion = Math.round(totalCongestion / sectorCount);
  const avgAqi = Math.round(totalAqi / sectorCount);
  const sumCarbon = parseFloat(totalCarbon.toFixed(1));
  const sumEnergy = Math.round(totalEnergy);

  // Helper for AQI color badge
  const getAqiColor = (val) => {
    if (val <= 50) return { name: "emerald", label: "Good" };
    if (val <= 100) return { name: "cyan", label: "Moderate" };
    if (val <= 150) return { name: "orange", label: "Unhealthy for Sensitive Groups" };
    return { name: "red", label: "Unhealthy" };
  };

  const aqiDetails = getAqiColor(avgAqi);

  // Helper for Congestion color badge
  const getCongestionLabel = (val) => {
    if (val <= 30) return { name: "emerald", label: "Clear" };
    if (val <= 60) return { name: "cyan", label: "Moderate" };
    if (val <= 85) return { name: "orange", label: "Heavy" };
    return { name: "red", label: "Gridlock" };
  };

  const congDetails = getCongestionLabel(avgCongestion);

  // Prepare chart data from historyData
  // historyData format: Array of [{ hour, 1: { ... }, 2: { ... } }]
  const carbonChartData = historyData.map((tick) => {
    let carbonSum = 0;
    Object.keys(tick).forEach((k) => {
      if (k !== "hour") carbonSum += tick[k].carbon;
    });
    return {
      time: `${tick.hour.toString().padStart(2, "0")}:00`,
      Carbon: parseFloat(carbonSum.toFixed(1)),
    };
  });

  const sectorChartData = sectors.map((s) => ({
    name: s.name,
    AQI: s.aqi,
    Congestion: s.congestion,
  }));

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "24px", padding: "8px" }}>
      {/* Top Welcome Title */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ margin: 0 }}>Smart City Overview</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "4px" }}>
            Real-time urban telemetry analytics and decision gateway
          </p>
        </div>
        
        <div style={{ display: "flex", gap: "10px" }}>
          <span
            className="badge cyan"
            style={{
              padding: "8px 12px",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "0.8rem",
            }}
          >
            <Activity size={14} style={{ animation: "pulseGlow 2s infinite" }} />
            System Live
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "20px",
        }}
      >
        {/* KPI 1: Air Quality */}
        <div className="glass-panel glowing" style={{ padding: "24px", position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: "500" }}>Avg Air Quality</span>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                background: "rgba(0, 242, 254, 0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-cyan)",
              }}
            >
              <Wind size={18} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
            <span style={{ fontSize: "2rem", fontWeight: "700", fontFamily: "var(--font-display)" }}>{avgAqi}</span>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>AQI</span>
          </div>
          <div style={{ marginTop: "12px" }}>
            <span className={`badge ${aqiDetails.name}`}>{aqiDetails.label}</span>
          </div>
        </div>

        {/* KPI 2: Traffic Congestion */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: "500" }}>Avg Congestion</span>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                background: "rgba(59, 130, 246, 0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-blue)",
              }}
            >
              <Car size={18} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
            <span style={{ fontSize: "2rem", fontWeight: "700", fontFamily: "var(--font-display)" }}>{avgCongestion}%</span>
          </div>
          <div style={{ marginTop: "12px" }}>
            <span className={`badge ${congDetails.name}`}>{congDetails.label}</span>
          </div>
        </div>

        {/* KPI 3: Carbon Output */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: "500" }}>Carbon Footprint</span>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                background: "rgba(16, 185, 129, 0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-emerald)",
              }}
            >
              <Leaf size={18} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
            <span style={{ fontSize: "2rem", fontWeight: "700", fontFamily: "var(--font-display)" }}>{sumCarbon}</span>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>tons / hour</span>
          </div>
          <div style={{ marginTop: "12px", fontSize: "0.75rem", color: "var(--text-muted)" }}>
            Aggregated carbon metrics
          </div>
        </div>

        {/* KPI 4: Energy Demand */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: "500" }}>Total Utility Load</span>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                background: "rgba(245, 158, 11, 0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-orange)",
              }}
            >
              <Zap size={18} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
            <span style={{ fontSize: "2rem", fontWeight: "700", fontFamily: "var(--font-display)" }}>{sumEnergy}</span>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>MWh</span>
          </div>
          <div style={{ marginTop: "12px", fontSize: "0.75rem", color: "var(--text-muted)" }}>
            Smart grid supply rate
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px" }}>
        {/* Carbon Footprint Trend Chart */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <h3 style={{ fontSize: "1.05rem", marginBottom: "20px" }}>Total City Carbon Footprint Trend</h3>
          <div style={{ width: "100%", height: "260px" }}>
            {carbonChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={carbonChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="var(--text-muted)" style={{ fontSize: "0.75rem" }} />
                  <YAxis stroke="var(--text-muted)" style={{ fontSize: "0.75rem" }} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(13, 20, 35, 0.95)",
                      border: "1px solid var(--border-glass)",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                  />
                  <Line type="monotone" dataKey="Carbon" stroke="var(--accent-emerald)" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
                Waiting for simulation cycles...
              </div>
            )}
          </div>
        </div>

        {/* Sector Analytics Comparison */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <h3 style={{ fontSize: "1.05rem", marginBottom: "20px" }}>Sector Metrics Comparison</h3>
          <div style={{ width: "100%", height: "260px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sectorChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" style={{ fontSize: "0.75rem" }} />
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
                <Bar dataKey="Congestion" fill="var(--accent-blue)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="AQI" fill="var(--accent-cyan)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sector Breakdown & Alarms Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px" }}>
        {/* Sector Details Table */}
        <div className="glass-panel" style={{ padding: "24px", overflow: "hidden" }}>
          <h3 style={{ fontSize: "1.05rem", marginBottom: "16px" }}>Detailed Sector Breakdown</h3>
          <div style={{ overflowX: "auto" }}>
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Sector Name</th>
                  <th>Congestion</th>
                  <th>AQI</th>
                  <th>Carbon Output</th>
                  <th>Utility Load</th>
                  <th>Noise Level</th>
                </tr>
              </thead>
              <tbody>
                {sectors.map((s) => (
                  <tr key={s.sectorId}>
                    <td style={{ fontWeight: "600", color: "#fff" }}>{s.name}</td>
                    <td>
                      <span style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
                        <span
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            background: s.congestion > 75 ? "var(--accent-red)" : s.congestion > 45 ? "var(--accent-orange)" : "var(--accent-emerald)",
                          }}
                        />
                        {s.congestion}%
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getAqiColor(s.aqi).name}`} style={{ padding: "2px 6px", fontSize: "0.7rem" }}>
                        {s.aqi}
                      </span>
                    </td>
                    <td>{s.carbon} t/h</td>
                    <td>{s.energy} MWh</td>
                    <td>{s.noise} dB</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Alarms Panel */}
        <div className="glass-panel" style={{ padding: "24px", display: "flex", flexDirection: "column", height: "350px" }}>
          <h3 style={{ fontSize: "1.05rem", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <AlertTriangle size={18} color="var(--accent-orange)" />
            Active Systems Alarms
          </h3>
          
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              paddingRight: "4px",
            }}
          >
            {alerts.length === 0 ? (
              <div
                style={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--text-muted)",
                  gap: "8px",
                }}
              >
                <AlertTriangle size={32} opacity={0.2} />
                <span style={{ fontSize: "0.8rem" }}>No active telemetry violations.</span>
              </div>
            ) : (
              alerts.slice(0, 10).map((a) => (
                <div
                  key={a.id}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    background: "rgba(239, 68, 68, 0.05)",
                    border: "1px solid rgba(239, 68, 68, 0.15)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                    animation: "fadeIn 0.2s ease-out",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--accent-red)" }}>
                      {a.ruleName}
                    </span>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{a.timestamp}</span>
                  </div>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                    Sector: **{a.sectorName}**
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                    Value: **{a.value}** (threshold {a.operator} {a.threshold})
                  </span>
                  <div style={{ marginTop: "4px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="badge red" style={{ fontSize: "0.65rem", padding: "2px 4px" }}>
                      Triggered Action
                    </span>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-primary)", fontWeight: "600" }}>
                      {a.action === "notify_admin" && "📣 Notify Admin"}
                      {a.action === "reroute_traffic" && "🚦 Reroute Traffic"}
                      {a.action === "activate_sprinklers" && "💧 Smart Cool Down"}
                      {a.action === "adjust_hvac" && "⚙️ HVAC Override"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <button
            onClick={() => onSelectTab("automation")}
            style={{
              width: "100%",
              padding: "8px",
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.05)",
              color: "var(--text-secondary)",
              fontSize: "0.8rem",
              borderRadius: "8px",
              cursor: "pointer",
              marginTop: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
            }}
          >
            Configure Automation Rules
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
