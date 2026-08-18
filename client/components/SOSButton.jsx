// ============================================================
// SOSButton.jsx — The SOS button for VICTIMS
// On press:
//   1. Captures GPS
//   2. Sends alert to backend API
//   3. Also emits via Socket.io instantly
//   4. Joins alert room to receive responder updates
// ============================================================

import { useState } from "react";
import { useSocket } from "../hooks/useSocket";
import { useGeolocation } from "../hooks/useGeolocation";

export default function SOSButton({ userId, emergencyType = "medical" }) {
  const [pressed, setPressed] = useState(false);
  const [alertId, setAlertId] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");

  const { location, error: gpsError, loading: gpsLoading } = useGeolocation();
  const { isConnected, alertStatus, triggerSOS, joinAlertRoom } = useSocket(userId, "user");

  const handleSOS = async () => {
    if (!location) {
      setStatusMsg("⚠️ Waiting for GPS... Try again in a second.");
      return;
    }
    if (pressed) return; // prevent double press

    setPressed(true);
    setStatusMsg("📡 Sending SOS...");

    // 1. Send to backend REST API (Member 2's route)
    try {
      const res = await fetch("/api/alerts/sos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`, // Member 2 provides token
        },
        body: JSON.stringify({
          type: emergencyType,
          location,
          userId,
        }),
      });

      const data = await res.json();
      const newAlertId = data.alertId;
      setAlertId(newAlertId);

      // 2. Also emit via socket for instant broadcast (faster than waiting for DB)
      triggerSOS({
        alertId: newAlertId,
        type: emergencyType,
        location,
        userId,
        message: "Urgent help needed!",
      });

      // 3. Join the alert's socket room to receive responder updates
      joinAlertRoom(newAlertId);

      setStatusMsg("🚨 SOS sent! Responders notified.");
    } catch (err) {
      setStatusMsg("❌ Failed to send SOS. Check your connection.");
      setPressed(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      {/* GPS status */}
      <p style={styles.gpsStatus}>
        {gpsLoading
          ? "📡 Getting your location..."
          : gpsError
          ? `⚠️ GPS error: ${gpsError}`
          : `📍 Location ready (${location?.lat?.toFixed(4)}, ${location?.lng?.toFixed(4)})`}
      </p>

      {/* Big SOS button */}
      <button
        onClick={handleSOS}
        disabled={pressed || gpsLoading}
        style={styles.sosButton(pressed)}
      >
        <span style={styles.sosText}>SOS</span>
        {pressed && <span style={styles.pulse} />}
      </button>

      {/* Status message */}
      {statusMsg && <p style={styles.status}>{statusMsg}</p>}

      {/* Responder assigned notification */}
      {alertStatus?.status === "assigned" && (
        <div style={styles.assignedBox}>
          <p>🚑 {alertStatus.message}</p>
          <p style={{ fontSize: "12px", color: "#94a3b8" }}>
            Responder ID: {alertStatus.responderId}
          </p>
        </div>
      )}

      {/* Alert resolved */}
      {alertStatus?.status === "resolved" && (
        <div style={{ ...styles.assignedBox, borderColor: "#22c55e" }}>
          <p>✅ {alertStatus.message}</p>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "20px",
    padding: "40px 20px",
  },
  gpsStatus: { fontSize: "13px", color: "#94a3b8" },
  sosButton: (pressed) => ({
    position: "relative",
    width: "160px",
    height: "160px",
    borderRadius: "50%",
    background: pressed ? "#7f1d1d" : "#dc2626",
    color: "#fff",
    border: "6px solid #fca5a5",
    cursor: pressed ? "not-allowed" : "pointer",
    fontSize: "36px",
    fontWeight: "900",
    boxShadow: pressed ? "none" : "0 0 40px #dc262688",
    transition: "all 0.3s",
    transform: pressed ? "scale(0.95)" : "scale(1)",
  }),
  sosText: { position: "relative", zIndex: 1 },
  pulse: {
    position: "absolute",
    inset: "-10px",
    borderRadius: "50%",
    border: "3px solid #ef4444",
    animation: "pulse 1.5s infinite",
  },
  status: { fontSize: "15px", color: "#f1f5f9", textAlign: "center" },
  assignedBox: {
    background: "#1e293b",
    border: "1px solid #4f46e5",
    borderRadius: "10px",
    padding: "16px 24px",
    textAlign: "center",
    color: "#e2e8f0",
  },
};