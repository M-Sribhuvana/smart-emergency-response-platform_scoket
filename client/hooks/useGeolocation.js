// ============================================================
// useGeolocation.js — Captures real GPS from the user's device
// Uses the browser's built-in navigator.geolocation API.
// No external library needed.
// ============================================================

import { useState, useEffect, useRef } from "react";

export function useGeolocation({ watch = false } = {}) {
  const [location, setLocation] = useState(null);   // { lat, lng, accuracy }
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const watchIdRef = useRef(null);

  const handleSuccess = (position) => {
    setLocation({
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy, // in meters
    });
    setLoading(false);
    setError(null);
  };

  const handleError = (err) => {
    setError(err.message);
    setLoading(false);
  };

  const options = {
    enableHighAccuracy: true, // use GPS chip, not cell towers
    timeout: 10000,           // wait max 10 seconds
    maximumAge: 0,            // always fresh location
  };

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported in this browser");
      setLoading(false);
      return;
    }

    if (watch) {
      // Continuously track location (for responders moving)
      watchIdRef.current = navigator.geolocation.watchPosition(
        handleSuccess,
        handleError,
        options
      );
    } else {
      // One-time snapshot (for SOS press)
      navigator.geolocation.getCurrentPosition(
        handleSuccess,
        handleError,
        options
      );
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [watch]);

  return { location, error, loading };
}