// Service to interface with Google Gemini API, with a high-fidelity local fallback.

export const askCivicPulseAgent = async (prompt, context, apiKey) => {
  const { telemetry, incidents, alerts, policies, hour } = context;

  // Format system prompt and dashboard context
  const systemPrompt = `You are CivicPulse AI, a smart city Decision Intelligence Assistant.
You are helping city administrators, municipal engineers, and urban planners analyze data, identify anomalies, and plan policies.

CURRENT SYSTEM CONTEXT:
- Sim Time: ${hour}:00
- Active Policies: Speed Limit: ${policies.speedLimit} mph, EV Transit Ratio: ${policies.evTransit}%, Green Space Ratio: ${policies.greenSpace}%, Waste sorting: ${policies.wasteMandate}%
- Telemetry Status:
${Object.values(telemetry).map(s => `  * Sector ${s.sectorId} (${s.name}): Congestion: ${s.congestion}%, AQI: ${s.aqi}, Carbon: ${s.carbon} t/h, Energy: ${s.energy} MWh, Temp: ${s.temp}°C, Noise: ${s.noise}dB`).join("\n")}
- Active Incidents Log (${incidents.length} items):
${incidents.map(i => `  * [${i.severity.toUpperCase()}] ${i.type} in ${i.sectorName} (${i.timestamp}): "${i.desc}"`).join("\n")}
- System Alarms Evaluated (${alerts.length} items active):
${alerts.map(a => `  * [ALARM] ${a.ruleName} in ${a.sectorName}: Metric "${a.metric}" value is ${a.value} (threshold ${a.threshold})`).join("\n")}

Respond to the user in a professional, quantitative, and action-oriented tone. Use Markdown (bullet points, bold text, and neat markdown tables if comparing sectors). If appropriate, reference specific sectors and recommend adjustments to the active policies to address issues. Keep answers relatively concise and focused on urban metrics.`;

  // If API key is available, call Gemini API
  if (apiKey && apiKey.trim() !== "") {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemPrompt}\n\nUser Question: ${prompt}` }],
              },
            ],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 800,
            },
          }),
        }
      );

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || `HTTP error ${response.status}`);
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return text;
      } else {
        throw new Error("Empty response from Gemini API.");
      }
    } catch (error) {
      console.error("Gemini API error:", error);
      return `⚠️ **Gemini API Error:** ${error.message}\n\n*Falling back to local analytical engine...*\n\n${generateLocalFallback(prompt, context)}`;
    }
  }

  // Fallback to local rule-based response engine
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(generateLocalFallback(prompt, context));
    }, 1200); // Simulate API latency
  });
};

// Generates highly context-aware smart responses without requiring API calls
const generateLocalFallback = (prompt, context) => {
  const query = prompt.toLowerCase();
  const { telemetry, incidents, alerts, policies } = context;

  const header = `🤖 **CivicPulse Local Engine** *(No Gemini API Key provided. Set one in Settings for full reasoning capabilities)*\n\n`;

  // 1. Analyze Anomalies
  if (query.includes("anomaly") || query.includes("anomalies") || query.includes("health") || query.includes("status")) {
    const criticalAqi = Object.values(telemetry).filter(s => s.aqi > 100);
    const criticalCong = Object.values(telemetry).filter(s => s.congestion > 70);
    const severeIncidents = incidents.filter(i => i.severity === "high" || i.severity === "medium");

    let response = `${header}### 🔍 City Health & Anomaly Audit\n\n`;

    if (criticalAqi.length === 0 && criticalCong.length === 0 && severeIncidents.length === 0) {
      return response + `All systems are functioning within normal baseline limits. No critical structural anomalies detected. Current average AQI is healthy.`;
    }

    if (criticalAqi.length > 0) {
      response += `#### 💨 Air Quality Concerns:\n`;
      criticalAqi.forEach(s => {
        response += `*   **${s.name}**: AQI is currently **${s.aqi}** (Unhealthy threshold exceeded). Primary suggestion: Increase **Green Space Ratio** (currently ${policies.greenSpace}%) and promote **EV Transit** (currently ${policies.evTransit}%).\n`;
      });
    }

    if (criticalCong.length > 0) {
      response += `\n#### 🚗 Mobility Congestion:\n`;
      criticalCong.forEach(s => {
        response += `*   **${s.name}**: Traffic index is at **${s.congestion}%** (Congested). Recommendation: Lower the local **Speed Limit** to smooth traffic flow (currently ${policies.speedLimit} mph) or expand public transit.\n`;
      });
    }

    if (severeIncidents.length > 0) {
      response += `\n#### 🚨 Active Incidents:\n`;
      severeIncidents.forEach(i => {
        response += `*   **[${i.severity.toUpperCase()}]** ${i.desc} in *${i.sectorName}* (Logged at ${i.timestamp}). Emergency response teams are dispatched.\n`;
      });
    }

    return response + `\n*Action item: Adjust corresponding policy sliders in the **Scenario Planner** tab to simulate structural mitigations.*`;
  }

  // 2. Carbon and Environmental
  if (query.includes("carbon") || query.includes("emissions") || query.includes("co2") || query.includes("green") || query.includes("eco")) {
    let totalCarbon = 0;
    Object.values(telemetry).forEach(s => totalCarbon += s.carbon);
    totalCarbon = parseFloat(totalCarbon.toFixed(1));

    return `${header}### 🌿 Carbon & Environmental Impact Analysis

*   **Total City Carbon Footprint**: **${totalCarbon} tons/hour**
*   **Active Environmental Policies**: 
    *   EV Transit Fleet: **${policies.evTransit}%**
    *   Green Space/Urban Canopy: **${policies.greenSpace}%**
    *   Waste Mandates: **${policies.wasteMandate}%**

#### Policy Simulation Insights:
*   Increasing **EV Transit Ratio** by **20%** will cut total carbon output by approximately **8%** over a 12-month adoption cycle.
*   Expanding **Green Space** by **10%** provides an urban cooling effect, reducing local thermal temperatures by **0.8°C** and lowering localized AQI in residential corridors.`;
  }

  // 3. Traffic and Mobility
  if (query.includes("traffic") || query.includes("congestion") || query.includes("commute") || query.includes("speed")) {
    const downtown = telemetry[1] || { congestion: 50 };
    const tech = telemetry[5] || { congestion: 40 };

    return `${header}### 🚗 Traffic & Mobility Assessment

*   **Downtown Core Congestion**: **${downtown.congestion}%**
*   **Tech Hub Congestion**: **${tech.congestion}%**
*   **Current Speed Limit Policy**: **${policies.speedLimit} mph**

#### Recommendations:
1.  **Lower Speed Limits in High Density Areas**: Lowering the city speed limit to **35 mph** (from ${policies.speedLimit} mph) has been simulated to reduce gridlock accidents by **18%** and improve overall traffic flow efficiency by reducing stop-and-start intervals.
2.  **Electrification Feed**: Elevating the EV Transit Ratio will improve micro-environmental metrics on congestion corridors without reducing travel speeds.`;
  }

  // 4. Incidents & Disaster
  if (query.includes("incident") || query.includes("accident") || query.includes("fire") || query.includes("emergency") || query.includes("police") || query.includes("flood")) {
    if (incidents.length === 0) {
      return `${header}### 🚨 Incident Logs\n\nNo active public safety or infrastructure incidents reported in the last 2 hours.`;
    }

    let response = `${header}### 🚨 Incident & Alert Log\n\nFound **${incidents.length}** active log reports. Critical issues:\n\n`;
    incidents.slice(0, 5).forEach(i => {
      response += `*   **[${i.severity.toUpperCase()}]** *${i.sectorName}*: ${i.desc} (Logged: ${i.timestamp})\n`;
    });

    if (alerts.length > 0) {
      response += `\n#### Triggered Automation Alarms:\n`;
      alerts.slice(0, 3).forEach(a => {
        response += `*   ⚠️ **${a.ruleName}** active in ${a.sectorName} (Metric *${a.metric}* = **${a.value}**)\n`;
      });
    }

    return response + `\nAll response vectors are deployed. You can manage automated dispatch rules in the **Automation Builder** tab.`;
  }

  // Default Summary
  return `${header}### 🏢 CivicPulse City Overview

Welcome to the Decision Intelligence assistant. Here is a brief snapshot of the city sectors:

| Sector | Congestion | AQI | Carbon Output | Energy Load |
| :--- | :---: | :---: | :---: | :---: |
${Object.values(telemetry).map(s => `| **${s.name}** | ${s.congestion}% | ${s.aqi} | ${s.carbon} t/h | ${s.energy} MWh |`).join("\n")}

**Available Inquiries:**
*   *"Are there any anomalies in the system?"* (Identify high-stress sectors)
*   *"What is our environmental carbon impact?"* (View carbon trends)
*   *"Analyze the traffic bottlenecks."* (Detailed traffic overview)
*   *"Show active emergency incident reports."* (View current incidents)

*To unlock actual AI intelligence and open-domain chats, paste your Gemini API key in the **Settings** cog on the top right.*`;
};
