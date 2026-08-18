// ============================================================
// VictimTrackingView.jsx — What the VICTIM sees after SOS
// Shows live responder movement on the map.
// Updates in real time via Socket.io without any refresh.
// ============================================================

import MapView from "./MapView";
import { useSocket } from "../hooks/useSocket";

/**
 * Props:
 *   userId          string  — victim's user ID
 *   alertId         string  — the created alert's ID
 *   victimLocation  { lat, lng }
 *   alertType       string
 */
export default function VictimTrackingView({
  userId,
  alertId,
  victimLocation,
  alertType,
}) {
  const { responderLocation, alertStatus, joinAlertRoom, isConnected } =
    useSocket(userId, "user");

  // Join the alert room when component mounts
  // (done in SOSButton already, but safe to call again)

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>🚑 Help is on the way</h2>

      <div style={styles.statusRow}>
        <div style={styles.badge(isConnected)}>
          {isConnected ? "● Live tracking active" : "○ Connecting..."}
        </div>
        {alertStatus?.status === "assigned" && (
          <div style={styles.assignedTag}>Responder assigned ✅</div>
        )}
      </div>

      {/* Map shows both victim pin + moving responder pin */}
      <MapView
        victimLocation={victimLocation}
        responderLocation={responderLocation}
        alertType={alertType}
      />

      {/* Info cards below map */}
      <div style={styles.infoGrid}>
        <InfoCard
          label="Your Location"
          value={
            victimLocation
              ? `${victimLocation.lat.toFixed(4)}, ${victimLocation.lng.toFixed(4)}`
              : "Fetching..."
          }
          icon="📍"
        />
        <InfoCard
          label="Responder Location"
          value={
            responderLocation
              ? `${responderLocation.lat.toFixed(4)}, ${responderLocation.lng.toFixed(4)}`
              : "Waiting for responder..."
          }
          icon="🚑"
        />
      </div>

      {alertStatus?.status === "resolved" && (
        <div style={styles.resolvedBanner}>
          ✅ Emergency resolved. Thank you for staying calm.
        </div>
      )}
    </div>
  );
}

function InfoCard({ label, value, icon }) {
  return (
    <div style={styles.infoCard}>
      <span style={{ fontSize: "24px" }}>{icon}</span>
      <div>
        <div style={styles.infoLabel}>{label}</div>
        <div style={styles.infoValue}>{value}</div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: "#0f0f1a",
    color: "#f1f5f9",
    minHeight: "100vh",
    padding: "24px",
    fontFamily: "'Segoe UI', sans-serif",
  },
  title: { fontSize: "22px", fontWeight: "700", marginBottom: "12px" },
  statusRow: { display: "flex", gap: "12px", marginBottom: "16px" },
  badge: (connected) => ({
    padding: "4px 14px",
    borderRadius: "999px",
    fontSize: "13px",
    color: connected ? "#22c55e" : "#94a3b8",
    background: connected ? "#16a34a22" : "#1e293b",
    border: `1px solid ${connected ? "#22c55e" : "#334155"}`,
  }),
  assignedTag: {
    padding: "4px 14px",
    borderRadius: "999px",
    fontSize: "13px",
    color: "#60a5fa",
    background: "#1e3a5f",
    border: "1px solid #3b82f6",
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
    marginTop: "16px",
  },
  infoCard: {
    background: "#1e293b",
    borderRadius: "10px",
    padding: "16px",
    display: "flex",
    gap: "12px",
    alignItems: "center",
  },
  infoLabel: { fontSize: "12px", color: "#64748b", marginBottom: "4px" },
  infoValue: { fontSize: "14px", color: "#e2e8f0", fontWeight: "600" },
  resolvedBanner: {
    marginTop: "20px",
    background: "#14532d22",
    border: "1px solid #22c55e",
    borderRadius: "10px",
    padding: "16px",
    textAlign: "center",
    color: "#22c55e",
    fontWeight: "600",
  },
};