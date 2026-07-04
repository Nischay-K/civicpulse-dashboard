import React, { useState, useEffect, useCallback, useRef } from "react";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import MapView from "./components/MapView";
import ScenarioPlannerView from "./components/ScenarioPlannerView";
import AutomationView from "./components/AutomationView";
import AIChatDrawer from "./components/AIChatDrawer";
import SettingsModal from "./components/SettingsModal";

import {
  generateInitialTelemetry,
  updateTelemetryTick,
  generateRandomIncident,
  evaluateAutomationRules,
} from "./services/cityEngine";

function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState("dashboard");

  // Simulation Time state
  const [hour, setHour] = useState(8); // Start at 8 AM
  const [isPlaying, setIsPlaying] = useState(true);

  // API Settings State
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [apiKey, setApiKey] = useState(() => {
    return localStorage.getItem("civicpulse_gemini_key") || "";
  });

  // Telemetry simulation state
  const [telemetry, setTelemetry] = useState(() => generateInitialTelemetry());
  const [historyData, setHistoryData] = useState([]); // Past ticks logs
  const [incidents, setIncidents] = useState([]);
  const [alerts, setAlerts] = useState([]);

  // Policies (Slider values)
  const [policies, setPolicies] = useState({
    speedLimit: 45,
    evTransit: 15,
    greenSpace: 8,
    wasteMandate: 25,
  });

  // Automation triggers rules
  const [rules, setRules] = useState([
    {
      id: 1,
      name: "Downtown Gridlock Warning",
      sectorId: 1, // Downtown
      metric: "congestion",
      operator: ">",
      threshold: 80,
      action: "reroute_traffic",
      active: true,
    },
    {
      id: 2,
      name: "Industrial Toxic Smog Alert",
      sectorId: 3, // Industrial
      metric: "aqi",
      operator: ">",
      threshold: 150,
      action: "activate_sprinklers",
      active: true,
    },
    {
      id: 3,
      name: "Global High Noise Warning",
      sectorId: 0, // Global
      metric: "noise",
      operator: ">",
      threshold: 80,
      action: "notify_admin",
      active: true,
    },
  ]);

  // Handle Save API Key
  const handleSaveKey = (newKey) => {
    setApiKey(newKey);
    localStorage.setItem("civicpulse_gemini_key", newKey);
  };

  // Run a single simulation step
  const stepSimulation = useCallback(() => {
    setHour((prevHour) => {
      const nextHour = (prevHour + 1) % 24;
      
      setTelemetry((prevTelemetry) => {
        // Step 1: Update telemetry values based on diurnal factors and active policies
        const nextTelemetry = updateTelemetryTick(prevTelemetry, nextHour, policies);
        
        // Step 2: Push to history logs
        setHistoryData((prevHistory) => {
          const newHistory = [...prevHistory, { hour: nextHour, ...nextTelemetry }];
          return newHistory.slice(-15); // Keep last 15 ticks for graphing trends
        });

        // Step 3: Evluate automation alerts
        evaluateAutomationRules(rules, nextTelemetry, (alert) => {
          setAlerts((prevAlerts) => {
            // Avoid duplicate active alerts for same sector and rule within same timestamp
            const isDuplicate = prevAlerts.some(
              (a) => a.ruleId === alert.ruleId && a.sectorId === alert.sectorId && a.timestamp === alert.timestamp
            );
            if (isDuplicate) return prevAlerts;
            return [alert, ...prevAlerts].slice(0, 30);
          });
        });

        // Step 4: Randomly trigger incidents (15% chance per tick)
        if (Math.random() < 0.15) {
          setIncidents((prevIncidents) => {
            return generateRandomIncident(prevIncidents, nextTelemetry);
          });
        }

        return nextTelemetry;
      });

      return nextHour;
    });
  }, [policies, rules]);

  // Simulation timer loop
  useEffect(() => {
    if (!isPlaying) return;

    // Simulation tick every 5 seconds
    const intervalId = setInterval(() => {
      stepSimulation();
    }, 5000);

    return () => clearInterval(intervalId);
  }, [isPlaying, stepSimulation]);

  // Seed initial history on mount
  useEffect(() => {
    let mockHour = hour;
    let mockTelemetry = { ...telemetry };
    const mockHistory = [];

    // Pre-populate 8 ticks of historical data
    for (let i = 0; i < 8; i++) {
      mockHour = (mockHour + 23) % 24; // step backward
      mockTelemetry = updateTelemetryTick(mockTelemetry, mockHour, policies);
      mockHistory.unshift({ hour: mockHour, ...mockTelemetry });
    }
    
    setHistoryData(mockHistory);
  }, []);

  // UI Event Handlers
  const handleUpdatePolicies = (updatedPolicies) => {
    setPolicies(updatedPolicies);
  };

  const handleAddRule = (newRule) => {
    setRules((prev) => [newRule, ...prev]);
  };

  const handleDeleteRule = (id) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const handleToggleRule = (id) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
    );
  };

  const handleClearAlerts = () => {
    setAlerts([]);
  };

  return (
    <div style={{ display: "flex", width: "100vw", height: "100vh", background: "var(--bg-deep)", overflow: "hidden" }}>
      {/* Sidebar Navigation & Sim controllers */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hour={hour}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        onStepSim={stepSimulation}
        activeAlertCount={alerts.length}
        setSettingsOpen={setSettingsOpen}
      />

      {/* Main Content Pane */}
      <main
        style={{
          flex: 1,
          padding: "24px 24px 24px 16px",
          overflowY: "auto",
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          gap: "24px",
        }}
      >
        {activeTab === "dashboard" && (
          <DashboardView
            telemetry={telemetry}
            historyData={historyData}
            alerts={alerts}
            incidents={incidents}
            onSelectTab={setActiveTab}
          />
        )}
        
        {activeTab === "map" && (
          <MapView
            telemetry={telemetry}
            incidents={incidents}
            alerts={alerts}
          />
        )}

        {activeTab === "planner" && (
          <ScenarioPlannerView
            telemetry={telemetry}
            policies={policies}
            onUpdatePolicies={handleUpdatePolicies}
          />
        )}

        {activeTab === "automation" && (
          <AutomationView
            rules={rules}
            alerts={alerts}
            onAddRule={handleAddRule}
            onDeleteRule={handleDeleteRule}
            onToggleRule={handleToggleRule}
            onClearAlerts={handleClearAlerts}
          />
        )}
      </main>

      {/* Floating AI Chat Assistant Drawer */}
      <AIChatDrawer
        context={{
          telemetry,
          incidents,
          alerts,
          policies,
          hour,
        }}
        apiKey={apiKey}
      />

      {/* Settings Modal (Gemini API Configuration) */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={apiKey}
        onSaveKey={handleSaveKey}
      />
    </div>
  );
}

export default App;
