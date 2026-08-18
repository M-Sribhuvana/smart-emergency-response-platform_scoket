// ============================================================
// useSocket.js — Custom React Hook
// This wraps the socket.io-client connection so ANY component
// in the React app can use it cleanly.
// ============================================================

import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5000"; // backend URL

export function useSocket(userId, role) {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [responderLocation, setResponderLocation] = useState(null);
  const [alertStatus, setAlertStatus] = useState(null);

  useEffect(() => {
    // 1. Create socket connection
    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket"],
    });

    const socket = socketRef.current;

    // 2. On connect, register this user with their role
    socket.on("connect", () => {
      setIsConnected(true);
      socket.emit("register", { userId, role });
      console.log("Socket connected:", socket.id);
    });

    // 3. Listen for new alerts (responders only)
    socket.on("new_alert", (alertData) => {
      setAlerts((prev) => [alertData, ...prev]); // prepend newest alert
    });

    // 4. Listen for responder assigned (victims)
    socket.on("responder_assigned", (data) => {
      setAlertStatus({
        status: "assigned",
        message: data.message,
        responderId: data.responderId,
      });
    });

    // 5. Live responder location coming in (victims watch this)
    socket.on("live_location", (data) => {
      setResponderLocation(data.location);
    });

    // 6. Alert taken by someone else (responders see this)
    socket.on("alert_taken", ({ alertId }) => {
      setAlerts((prev) =>
        prev.map((a) => (a.alertId === alertId ? { ...a, taken: true } : a))
      );
    });

    // 7. Alert resolved
    socket.on("alert_closed", (data) => {
      setAlertStatus({ status: "resolved", message: data.message });
    });

    socket.on("disconnect", () => setIsConnected(false));

    // Cleanup on component unmount
    return () => socket.disconnect();
  }, [userId, role]);

  // Functions components can call
  const triggerSOS = (alertData) => {
    socketRef.current?.emit("sos_triggered", alertData);
  };

  const acceptAlert = (alertId, responderId, responderLocation) => {
    socketRef.current?.emit("accept_alert", { alertId, responderId, responderLocation });
  };

  const joinAlertRoom = (alertId) => {
    socketRef.current?.emit("join_alert_room", { alertId });
  };

  const sendLocationUpdate = (alertId, responderId, location) => {
    socketRef.current?.emit("responder_location_update", { alertId, responderId, location });
  };

  const resolveAlert = (alertId) => {
    socketRef.current?.emit("alert_resolved", { alertId });
  };

  return {
    isConnected,
    alerts,
    responderLocation,
    alertStatus,
    triggerSOS,
    acceptAlert,
    joinAlertRoom,
    sendLocationUpdate,
    resolveAlert,
  };
}