// Smart City Engine - Manages simulation telemetry, what-if policies, and automation alerts.

export const SECTORS = {
  1: { id: 1, name: "Downtown Core", center: [40.7128, -74.0060], type: "commercial", color: "#3b82f6" },
  2: { id: 2, name: "Waterfront District", center: [40.7250, -73.9980], type: "residential", color: "#00f2fe" },
  3: { id: 3, name: "Industrial Zone", center: [40.7010, -73.9850], type: "industrial", color: "#f59e0b" },
  4: { id: 4, name: "Residential Green", center: [40.7180, -74.0200], type: "suburban", color: "#10b981" },
  5: { id: 5, name: "Tech Hub", center: [40.7350, -74.0100], type: "commercial", color: "#8b5cf6" },
};

// Generates initial state for all sectors
export const generateInitialTelemetry = () => {
  const telemetry = {};
  
  Object.keys(SECTORS).forEach((sectorId) => {
    const sId = parseInt(sectorId);
    let baseAqi = 40;
    let baseCongestion = 30;
    let baseCarbon = 15;
    let baseEnergy = 50;

    if (sId === 1) { // Downtown
      baseCongestion = 75; baseAqi = 95; baseCarbon = 35; baseEnergy = 90;
    } else if (sId === 3) { // Industrial
      baseCongestion = 45; baseAqi = 145; baseCarbon = 65; baseEnergy = 120;
    } else if (sId === 5) { // Tech Hub
      baseCongestion = 55; baseAqi = 65; baseCarbon = 22; baseEnergy = 85;
    } else if (sId === 2) { // Waterfront
      baseCongestion = 35; baseAqi = 50; baseCarbon = 12; baseEnergy = 45;
    } else { // Residential
      baseCongestion = 20; baseAqi = 35; baseCarbon = 8; baseEnergy = 30;
    }

    telemetry[sId] = {
      sectorId: sId,
      name: SECTORS[sId].name,
      congestion: baseCongestion, // 0 - 100
      aqi: baseAqi,              // 0 - 500
      carbon: baseCarbon,        // tons/hr
      energy: baseEnergy,        // MWh
      temp: 24.5 + (Math.random() * 2 - 1), // Celsius
      noise: sId === 3 ? 75 : sId === 1 ? 70 : 50, // dB
    };
  });

  return telemetry;
};

// Applies time-of-day changes, policy effects, and random noise to simulate real-time sensors
export const updateTelemetryTick = (currentTelemetry, hourOfDay, policies) => {
  const nextTelemetry = {};
  
  // Policy Scale Factors
  // policies = { speedLimit: 20-70, evTransit: 0-100, greenSpace: 0-50, wasteMandate: 0-100 }
  const { speedLimit = 50, evTransit = 10, greenSpace = 5, wasteMandate = 20 } = policies;

  // Calculate reductions based on policy settings
  const carbonPolicyReduction = (evTransit * 0.4) + (greenSpace * 0.3) + ((50 - speedLimit) * 0.1); 
  const aqiPolicyReduction = (evTransit * 0.3) + (greenSpace * 0.8);
  const congestionReduction = ((50 - speedLimit) * 0.4) + (evTransit * 0.1); // speed reductions can ease congestion flows
  
  // Time-of-day weights (diurnal traffic & energy cycles)
  const isRushHour = (hourOfDay >= 7 && hourOfDay <= 9) || (hourOfDay >= 16 && hourOfDay <= 18);
  const isNight = hourOfDay < 6 || hourOfDay > 22;
  const timeWeightCongestion = isRushHour ? 1.5 : isNight ? 0.3 : 0.9;
  const timeWeightEnergy = isNight ? 0.5 : isRushHour ? 1.2 : 1.0;

  Object.keys(currentTelemetry).forEach((sectorId) => {
    const sId = parseInt(sectorId);
    const prev = currentTelemetry[sId];

    // Core base calculations per sector
    let newCongestion = prev.congestion + (Math.random() * 6 - 3);
    let newAqi = prev.aqi + (Math.random() * 8 - 4);
    let newCarbon = prev.carbon + (Math.random() * 2 - 1);
    let newEnergy = prev.energy + (Math.random() * 4 - 2);
    let baseNoise = sId === 3 ? 75 : sId === 1 ? 70 : 50;

    // Apply diurnal patterns
    newCongestion *= timeWeightCongestion;
    newEnergy *= timeWeightEnergy;
    newCarbon *= (isRushHour ? 1.4 : isNight ? 0.5 : 1.0);

    // Apply policy reductions
    newCarbon = Math.max(2, newCarbon * (1 - Math.min(0.85, carbonPolicyReduction / 100)));
    newAqi = Math.max(10, newAqi * (1 - Math.min(0.75, aqiPolicyReduction / 100)));
    newCongestion = Math.max(5, newCongestion * (1 - Math.min(0.60, congestionReduction / 100)));
    
    // Noise scales with speed limits and EV transit ratio
    let newNoise = baseNoise - (evTransit * 0.15) - ((50 - speedLimit) * 0.2) + (Math.random() * 4 - 2);

    // Bound values
    newCongestion = Math.min(100, Math.max(0, Math.round(newCongestion)));
    newAqi = Math.min(500, Math.max(0, Math.round(newAqi)));
    newCarbon = Math.min(200, Math.max(0, parseFloat(newCarbon.toFixed(1))));
    newEnergy = Math.min(300, Math.max(10, Math.round(newEnergy)));
    newNoise = Math.min(110, Math.max(30, Math.round(newNoise)));
    
    // Temperature scales slightly down with green spaces, fluctuates with day cycle
    const tempOffset = 4 * Math.sin((hourOfDay - 6) * Math.PI / 12); // peak temp at 2 PM (14h)
    let newTemp = 20.0 + tempOffset - (greenSpace * 0.08) + (Math.random() * 0.4 - 0.2);

    nextTelemetry[sId] = {
      ...prev,
      congestion: newCongestion,
      aqi: newAqi,
      carbon: newCarbon,
      energy: newEnergy,
      noise: newNoise,
      temp: parseFloat(newTemp.toFixed(1)),
    };
  });

  return nextTelemetry;
};

// Simulated Incident generator
const INCIDENT_DESCS = {
  traffic: [
    "Gridlock reported due to minor fender-bender",
    "Lane blockage by broken-down delivery van",
    "Signal light malfunction causing backups",
    "Construction crew narrowing traffic flow",
  ],
  environmental: [
    "Localized high smog reading near arterial corridor",
    "Minor sewage odor complaint received",
    "Illegal dump site flagged on roadside",
    "Localized heat island spike reported near concrete docks",
  ],
  public_safety: [
    "Water main rupture causing localized flooding",
    "Power transformer outage reported",
    "Citizen feedback flags missing street lights",
    "Elevated crowd concentration reported near commercial squares",
  ]
};

export const generateRandomIncident = (currentIncidents, telemetry) => {
  const types = ["traffic", "environmental", "public_safety"];
  const selectedType = types[Math.floor(Math.random() * types.length)];
  const sectorId = Math.floor(Math.random() * 5) + 1;
  const descriptions = INCIDENT_DESCS[selectedType];
  const desc = descriptions[Math.floor(Math.random() * descriptions.length)];
  const severities = ["low", "medium", "high"];
  
  // High traffic or high AQI makes severe incidents more likely
  let severity = "low";
  const sectorData = telemetry[sectorId];
  if (selectedType === "traffic" && sectorData.congestion > 70) {
    severity = Math.random() > 0.4 ? "high" : "medium";
  } else if (selectedType === "environmental" && sectorData.aqi > 150) {
    severity = Math.random() > 0.3 ? "high" : "medium";
  } else {
    severity = severities[Math.floor(Math.random() * 2.5)]; // biased towards low/medium
  }

  const newIncident = {
    id: `INC-${Date.now()}-${Math.floor(Math.random()*100)}`,
    type: selectedType,
    sectorId,
    sectorName: SECTORS[sectorId].name,
    desc,
    severity,
    resolved: false,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };

  return [newIncident, ...currentIncidents].slice(0, 30); // Keep max 30 incidents
};

// Scenario Planner: Runs a multi-year trend calculation based on selected policy adjustments
export const runMultiYearSimulation = (policies, baseTelemetry) => {
  const years = [2026, 2027, 2028, 2029, 2030, 2031];
  const results = [];
  
  // Extract policy settings
  const { speedLimit = 50, evTransit = 10, greenSpace = 5, wasteMandate = 20 } = policies;

  // Aggregate current metrics
  let totalCarbon = 0;
  let avgAqi = 0;
  let avgCongestion = 0;
  let totalEnergy = 0;
  const sectorCount = Object.keys(baseTelemetry).length;

  Object.values(baseTelemetry).forEach((s) => {
    totalCarbon += s.carbon;
    avgAqi += s.aqi;
    avgCongestion += s.congestion;
    totalEnergy += s.energy;
  });

  avgAqi = Math.round(avgAqi / sectorCount);
  avgCongestion = Math.round(avgCongestion / sectorCount);

  // Projection math
  years.forEach((year, index) => {
    const progressFactor = index / (years.length - 1); // 0 to 1
    
    // Base urban growth rates without policy (e.g. 2% population/industrial increase per year)
    const growthCarbon = 1 + (0.02 * index);
    const growthAqi = 1 + (0.015 * index);
    const growthCongestion = 1 + (0.03 * index);
    const growthEnergy = 1 + (0.04 * index);

    // Reductions computed over time as policy adopts
    const carbonRed = (evTransit * 0.5 + greenSpace * 0.2 + (50 - speedLimit) * 0.05) * progressFactor;
    const aqiRed = (greenSpace * 0.9 + evTransit * 0.25) * progressFactor;
    const congestionRed = ((50 - speedLimit) * 0.35 + evTransit * 0.15) * progressFactor;
    const energyRed = (wasteMandate * 0.15 + (50 - speedLimit) * 0.05) * progressFactor; // recycling, efficiency saves energy

    // Final simulated metrics for this year
    let yrCarbon = totalCarbon * growthCarbon * (1 - Math.min(0.80, carbonRed / 100));
    let yrAqi = avgAqi * growthAqi * (1 - Math.min(0.70, aqiRed / 100));
    let yrCong = avgCongestion * growthCongestion * (1 - Math.min(0.50, congestionRed / 100));
    let yrEnergy = totalEnergy * growthEnergy * (1 - Math.min(0.30, energyRed / 100));

    results.push({
      year,
      carbon: parseFloat(yrCarbon.toFixed(1)),
      aqi: Math.round(yrAqi),
      congestion: Math.round(yrCong),
      energy: Math.round(yrEnergy),
    });
  });

  return results;
};

// Evaluates user-defined rules and triggers alerts
export const evaluateAutomationRules = (rules, telemetry, onAlertTriggered) => {
  if (!rules || rules.length === 0) return;

  rules.forEach((rule) => {
    if (!rule.active) return;
    
    const targetSector = parseInt(rule.sectorId);
    const metric = rule.metric; // congestion, aqi, carbon, noise, temp
    const operator = rule.operator; // >, <, =
    const threshold = parseFloat(rule.threshold);

    // Evaluate either specific sector or all sectors
    const sectorsToEvaluate = targetSector === 0 
      ? Object.keys(telemetry)
      : [targetSector];

    sectorsToEvaluate.forEach((sId) => {
      const data = telemetry[sId];
      if (!data) return;

      const currentValue = data[metric];
      let conditionMet = false;

      if (operator === ">") conditionMet = currentValue > threshold;
      else if (operator === "<") conditionMet = currentValue < threshold;
      else if (operator === "=") conditionMet = Math.abs(currentValue - threshold) < 0.1;

      if (conditionMet) {
        onAlertTriggered({
          id: `ALERT-${rule.id}-${sId}-${Date.now()}`,
          ruleId: rule.id,
          ruleName: rule.name,
          sectorId: sId,
          sectorName: SECTORS[sId].name,
          metric,
          value: currentValue,
          threshold,
          action: rule.action, // "notify_admin", "reroute_traffic", "activate_sprinklers", "adjust_hvac"
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        });
      }
    });
  });
};
