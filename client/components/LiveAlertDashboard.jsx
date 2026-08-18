// ============================================================
// LiveAlertDashboard.jsx — Responder's real-time alert feed
// This is what RESPONDERS see.
// Alerts appear instantly via Socket.io — no page refresh.
// ============================================================

import { useState } from "react";
import { useSocket } from "../hooks/useSocket";
import { useGeolocation } from "../hooks/useGeolocation";
import { formatDistance } from "../utils/mapUtils";

// Icons (using Unicode so no library needed)
const ICONS = { medical: "🚑", fire: "🔥", police: "🚓", default: "🚨" };

/**
 * Props:
 *   responderId  string  — from auth/login (Member 2 provides this)
 */
export default function LiveAlertDashboard({ responderId }) {
  const { location } = useGeolocation(); // responder's own GPS
  const {
    isConnected,
    alerts,
    acceptAlert,
    sendLocationUpdate,
  } = useSocket(responderId, "responder");

  const [acceptedAlerts, setAcceptedAlerts] = useState(new Set());

  const handleAccept = (alert) => {
    if (!location) {
      alert("Enable GPS to accept alerts");
      return;
    }

    acceptAlert(alert.alertId, responderId, location);
    setAcceptedAlerts((prev) => new Set([...prev, alert.alertId]));

    // Start sending location every 3 seconds
    const interval = setInterval(() => {
      navigator.geolocation.getCurrentPosition((pos) => {
        sendLocationUpdate(alert.alertId, responderId, {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      });
    }, 3000);

    // Stop after 30 minutes
    setTimeout(() => clearInterval(interval), 30 * 60 * 1000);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>🚨 Live Emergency Feed</h1>
        <div style={styles.statusBadge(isConnected)}>
          {isConnected ? "● LIVE" : "○ Offline"}
        </div>
      </div>

      {/* Alert count */}
      <p style={styles.subtitle}>
        {alerts.length === 0
          ? "No active alerts. Standing by..."
          : `${alerts.length} active alert${alerts.length > 1 ? "s" : ""}`}
      </p>

      {/* Alert cards */}
      <div style={styles.feed}>
        {alerts.map((alert) => (
          <AlertCard
            key={alert.alertId}
            alert={alert}
            accepted={acceptedAlerts.has(alert.alertId)}
            onAccept={() => handleAccept(alert)}
          />
        ))}
      </div>
    </div>
  );
}

function AlertCard({ alert, accepted, onAccept }) {
  const icon = ICONS[alert.type] || ICONS.default;
  const timeAgo = getTimeAgo(alert.timestamp);

  return (
    <div style={styles.card(alert.taken)}>
      <div style={styles.cardTop}>
        <span style={styles.alertIcon}>{icon}</span>
        <div>
          <div style={styles.alertType}>{alert.type?.toUpperCase() || "EMERGENCY"}</div>
          <div style={styles.alertTime}>{timeAgo}</div>
        </div>
        {alert.taken && <span style={styles.takenBadge}>Taken</span>}
      </div>

      <p style={styles.alertMsg}>{alert.message || "Emergency assistance needed"}</p>

      <div style={styles.cardActions}>
        {!alert.taken && !accepted && (
          <button style={styles.acceptBtn} onClick={onAccept}>
            ✅ Accept Alert
          </button>
        )}
        {accepted && (
          <span style={styles.acceptedLabel}>✅ You accepted this</span>
        )}
        <a
          href={`https://www.google.com/maps?q=${alert.location?.lat},${alert.location?.lng}`}
          target="_blank"
          rel="noreferrer"
          style={styles.mapLink}
        >
          📍 Open Map
        </a>
      </div>
    </div>
  );
}

function getTimeAgo(timestamp) {
  if (!timestamp) return "";
  const diff = Math.floor((Date.now() - new Date(timestamp)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

// Inline styles (keeps this file self-contained)
const styles = {
  container: {
    minHeight: "100vh",
    background: "#0f0f1a",
    color: "#f1f5f9",
    padding: "24px",
    fontFamily: "'Segoe UI', sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },
  title: { fontSize: "24px", fontWeight: "700", margin: 0 },
  statusBadge: (connected) => ({
    padding: "4px 14px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "600",
    background: connected ? "#16a34a22" : "#6b728022",
    color: connected ? "#22c55e" : "#9ca3af",
    border: `1px solid ${connected ? "#22c55e" : "#4b5563"}`,
  }),
  subtitle: { color: "#94a3b8", fontSize: "14px", marginBottom: "20px" },
  feed: { display: "flex", flexDirection: "column", gap: "16px" },
  card: (taken) => ({
    background: taken ? "#1e293b" : "#1e1e35",
    border: `1px solid ${taken ? "#334155" : "#4f46e5"}`,
    borderRadius: "12px",
    padding: "20px",
    opacity: taken ? 0.6 : 1,
    transition: "all 0.3s",
  }),
  cardTop: { display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" },
  alertIcon: { fontSize: "28px" },
  alertType: { fontWeight: "700", fontSize: "16px", color: "#e2e8f0" },
  alertTime: { fontSize: "12px", color: "#64748b" },
  takenBadge: {
    marginLeft: "auto",
    background: "#374151",
    color: "#9ca3af",
    padding: "2px 10px",
    borderRadius: "999px",
    fontSize: "12px",
  },
  alertMsg: { color: "#94a3b8", fontSize: "14px", margin: "0 0 14px 0" },
  cardActions: { display: "flex", gap: "10px", alignItems: "center" },
  acceptBtn: {
    background: "#16a34a",
    color: "#fff",
    border: "none",
    padding: "8px 18px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },
  acceptedLabel: { color: "#22c55e", fontSize: "14px", fontWeight: "600" },
  mapLink: {
    color: "#60a5fa",
    fontSize: "14px",
    textDecoration: "none",
    marginLeft: "auto",
  },
};