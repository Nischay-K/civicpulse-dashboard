import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { SECTORS } from "../services/cityEngine";
import { Navigation, AlertTriangle, ShieldAlert, Wind, Car, Eye } from "lucide-react";

export default function MapView({ telemetry, incidents, alerts }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  
  const [selectedSectorId, setSelectedSectorId] = useState(1);
  const markersRef = useRef({});
  const circlesRef = useRef({});
  const incidentMarkersRef = useRef([]);

  // 1. Initialize Map
  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current) {
      // Set view to Downtown Core center [40.7128, -74.0060]
      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false
      }).setView([40.7180, -74.0060], 13.5);

      // Add dark-friendly tile layer
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
      }).addTo(map);

      // Add Zoom control at bottom right
      L.control.zoom({ position: "bottomright" }).addTo(map);

      mapInstanceRef.current = map;

      // Draw Sector Boundaries (Circles)
      Object.values(SECTORS).forEach((sector) => {
        const circle = L.circle(sector.center, {
          color: sector.color,
          fillColor: sector.color,
          fillOpacity: 0.08,
          radius: 900,
          weight: 1.5,
          dashArray: "4, 6"
        }).addTo(map);

        // Custom div icon marker for sector center
        const centerIcon = L.divIcon({
          className: "custom-sector-center",
          html: `<div style="
            background: ${sector.color};
            width: 14px;
            height: 14px;
            border-radius: 50%;
            border: 2px solid #fff;
            box-shadow: 0 0 10px ${sector.color}, 0 0 20px ${sector.color};
            cursor: pointer;
          "></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        });

        const marker = L.marker(sector.center, { icon: centerIcon })
          .addTo(map)
          .bindPopup(`<strong>${sector.name}</strong><br/>Type: ${sector.type.toUpperCase()}`);

        marker.on("click", () => {
          setSelectedSectorId(sector.id);
        });

        markersRef.current[sector.id] = marker;
        circlesRef.current[sector.id] = circle;
      });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 2. Fly to Selected Sector
  const handleSelectSector = (id) => {
    setSelectedSectorId(id);
    const sector = SECTORS[id];
    if (mapInstanceRef.current && sector) {
      mapInstanceRef.current.flyTo(sector.center, 14, {
        animate: true,
        duration: 1.2
      });
      markersRef.current[id].openPopup();
    }
  };

  // 3. Draw & Update Incident pins when incidents change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear old markers
    incidentMarkersRef.current.forEach((m) => map.removeLayer(m));
    incidentMarkersRef.current = [];

    // Draw active incidents
    incidents.forEach((inc) => {
      // Offset incident coordinate slightly from sector center to avoid overlaps
      const baseCenter = SECTORS[inc.sectorId].center;
      const offsetLat = (Math.random() - 0.5) * 0.006;
      const offsetLng = (Math.random() - 0.5) * 0.006;
      const incidentCoord = [baseCenter[0] + offsetLat, baseCenter[1] + offsetLng];

      const color = inc.severity === "high" ? "var(--accent-red)" : inc.severity === "medium" ? "var(--accent-orange)" : "var(--accent-cyan)";
      const glowColor = inc.severity === "high" ? "rgba(239, 68, 68, 0.4)" : "rgba(245, 158, 11, 0.4)";

      const incidentIcon = L.divIcon({
        className: "custom-incident-pin",
        html: `<div style="
          background: ${color};
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 1px solid #fff;
          box-shadow: 0 0 8px ${color}, 0 0 16px ${glowColor};
          animation: pulseGlow 1.5s infinite;
        "></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
      });

      const m = L.marker(incidentCoord, { icon: incidentIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: 'Inter', sans-serif;">
            <strong style="color: ${color};">[${inc.severity.toUpperCase()} ALERT]</strong><br/>
            <strong>Type:</strong> ${inc.type.toUpperCase()}<br/>
            <strong>Desc:</strong> ${inc.desc}<br/>
            <span style="font-size: 0.75rem; color: #888;">Logged at ${inc.timestamp}</span>
          </div>
        `);

      incidentMarkersRef.current.push(m);
    });
  }, [incidents]);

  // 4. Update Sector circles styling based on active alarms
  useEffect(() => {
    Object.keys(circlesRef.current).forEach((sectorId) => {
      const sId = parseInt(sectorId);
      const circle = circlesRef.current[sId];
      if (!circle) return;

      const sectorAlerts = alerts.filter((a) => a.sectorId === sId);
      
      if (sectorAlerts.length > 0) {
        circle.setStyle({
          color: "var(--accent-red)",
          fillColor: "var(--accent-red)",
          fillOpacity: 0.15,
          weight: 2,
          dashArray: "6, 6"
        });
      } else {
        circle.setStyle({
          color: SECTORS[sId].color,
          fillColor: SECTORS[sId].color,
          fillOpacity: 0.08,
          weight: 1.5,
          dashArray: "4, 6"
        });
      }
    });
  }, [alerts]);

  const activeSectorData = telemetry[selectedSectorId];

  return (
    <div
      className="animate-fade-in"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 340px",
        gap: "24px",
        height: "calc(100vh - 64px)",
        padding: "8px"
      }}
    >
      {/* Leaflet Map Area */}
      <div
        className="glass-panel"
        style={{
          position: "relative",
          height: "100%",
          overflow: "hidden",
          border: "1px solid var(--border-glass)",
        }}
      >
        <div ref={mapContainerRef} style={{ width: "100%", height: "100%" }} />
        
        {/* Floating Quick Stats HUD */}
        {activeSectorData && (
          <div
            className="glass-panel"
            style={{
              position: "absolute",
              top: "20px",
              left: "20px",
              background: "rgba(13, 20, 35, 0.85)",
              padding: "16px 20px",
              borderRadius: "12px",
              zIndex: 99,
              display: "flex",
              gap: "20px",
              boxShadow: "var(--shadow-glass)",
              pointerEvents: "none"
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase" }}>Focus Sector</span>
              <span style={{ fontSize: "0.95rem", fontWeight: "700", color: "#fff" }}>{activeSectorData.name}</span>
            </div>
            
            <div style={{ width: "1px", background: "rgba(255,255,255,0.08)" }} />
            
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase" }}>Congestion</span>
              <span style={{ fontSize: "0.95rem", fontWeight: "700", color: "var(--accent-blue)" }}>{activeSectorData.congestion}%</span>
            </div>

            <div style={{ width: "1px", background: "rgba(255,255,255,0.08)" }} />

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase" }}>Air Quality</span>
              <span style={{ fontSize: "0.95rem", fontWeight: "700", color: "var(--accent-cyan)" }}>{activeSectorData.aqi} AQI</span>
            </div>
          </div>
        )}
      </div>

      {/* Map Control Center Sidebar */}
      <div style={{ display: "flex", flexDirection: "column", gap: "20px", overflowY: "auto", height: "100%" }}>
        {/* Sector Selector List */}
        <div className="glass-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <h3 style={{ fontSize: "0.95rem", display: "flex", alignItems: "center", gap: "6px" }}>
            <Navigation size={16} color="var(--accent-cyan)" />
            Sector Navigation HUD
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {Object.values(SECTORS).map((s) => {
              const tel = telemetry[s.id] || { congestion: 0, aqi: 0 };
              const isSelected = selectedSectorId === s.id;
              const hasAlert = alerts.some((a) => a.sectorId === s.id);

              return (
                <button
                  key={s.id}
                  onClick={() => handleSelectSector(s.id)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    padding: "12px",
                    borderRadius: "10px",
                    border: isSelected ? `1px solid ${s.color}` : "1px solid rgba(255, 255, 255, 0.05)",
                    background: isSelected ? "rgba(255,255,255,0.03)" : "rgba(255, 255, 255, 0.01)",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.2s ease"
                  }}
                  className="hover-card"
                >
                  <div style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <span style={{ fontWeight: "700", fontSize: "0.85rem", color: isSelected ? "#fff" : "var(--text-secondary)" }}>
                      {s.name}
                    </span>
                    {hasAlert ? (
                      <span className="badge red" style={{ fontSize: "0.6rem", padding: "1px 4px" }}>
                        ALARM
                      </span>
                    ) : (
                      <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "capitalize" }}>
                        {s.type}
                      </span>
                    )}
                  </div>
                  
                  <div style={{ display: "flex", gap: "16px", fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    <span>Congestion: <strong style={{ color: "var(--accent-blue)" }}>{tel.congestion}%</strong></span>
                    <span>AQI: <strong style={{ color: "var(--accent-cyan)" }}>{tel.aqi}</strong></span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Local Emergency dispatch logs overlay */}
        <div className="glass-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
          <h3 style={{ fontSize: "0.95rem", display: "flex", alignItems: "center", gap: "6px", marginBottom: "12px" }}>
            <ShieldAlert size={16} color="var(--accent-red)" />
            Real-time Incident Pins ({incidents.length})
          </h3>

          <div
            style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "10px"
            }}
          >
            {incidents.length === 0 ? (
              <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "0.8rem" }}>
                No active incidents in this cycle.
              </div>
            ) : (
              incidents.map((i) => {
                const isHigh = i.severity === "high";
                const isMed = i.severity === "medium";
                const color = isHigh ? "var(--accent-red)" : isMed ? "var(--accent-orange)" : "var(--accent-cyan)";
                return (
                  <div
                    key={i.id}
                    style={{
                      padding: "10px",
                      borderRadius: "8px",
                      background: "rgba(255,255,255,0.01)",
                      borderLeft: `3px solid ${color}`,
                      borderTop: "1px solid rgba(255,255,255,0.03)",
                      borderRight: "1px solid rgba(255,255,255,0.03)",
                      borderBottom: "1px solid rgba(255,255,255,0.03)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "2px",
                      fontSize: "0.75rem"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontWeight: "700", color: "#fff" }}>{i.type.toUpperCase()}</span>
                      <span style={{ color: "var(--text-muted)" }}>{i.timestamp}</span>
                    </div>
                    <span style={{ color: "var(--text-secondary)" }}>{i.desc}</span>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "4px" }}>
                      <span style={{ color: "var(--text-muted)" }}>Sector: {i.sectorName}</span>
                      <button
                        onClick={() => handleSelectSector(i.sectorId)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "var(--accent-cyan)",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "2px",
                          fontWeight: "600",
                          fontSize: "0.7rem"
                        }}
                      >
                        <Eye size={10} />
                        Locate
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
