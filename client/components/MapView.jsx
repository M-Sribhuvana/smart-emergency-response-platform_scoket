// ============================================================
// MapView.jsx — Google Maps component
// Shows:
//   - Victim's location (red pin)
//   - Responder's live location (blue pin, moves in real time)
//   - Circle showing alert radius
// ============================================================

import { useEffect, useRef } from "react";

// ⚠️ Replace with your actual key from console.cloud.google.com
const GOOGLE_MAPS_API_KEY = "YOUR_GOOGLE_MAPS_API_KEY";

// Dynamically load Google Maps script (only once)
function loadGoogleMapsScript() {
  return new Promise((resolve) => {
    if (window.google) return resolve(); // already loaded
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}`;
    script.onload = resolve;
    document.head.appendChild(script);
  });
}

/**
 * Props:
 *   victimLocation    { lat, lng }  — where the SOS came from
 *   responderLocation { lat, lng }  — live responder position (updates)
 *   alertType         string        — "medical" | "fire" | "police"
 */
export default function MapView({ victimLocation, responderLocation, alertType }) {
  const mapRef = useRef(null);       // DOM div
  const mapInstanceRef = useRef(null);
  const victimMarkerRef = useRef(null);
  const responderMarkerRef = useRef(null);
  const circleRef = useRef(null);

  // Color by alert type
  const alertColor = {
    medical: "#ef4444",
    fire: "#f97316",
    police: "#3b82f6",
  }[alertType] || "#ef4444";

  // Initialize map on first load
  useEffect(() => {
    if (!victimLocation) return;

    loadGoogleMapsScript().then(() => {
      const google = window.google;

      // Create map centered on victim
      const map = new google.maps.Map(mapRef.current, {
        center: victimLocation,
        zoom: 15,
        mapTypeId: "roadmap",
        styles: darkMapStyles, // custom dark theme (defined below)
        disableDefaultUI: false,
        zoomControl: true,
      });

      mapInstanceRef.current = map;

      // Victim marker (pulsing red)
      victimMarkerRef.current = new google.maps.Marker({
        position: victimLocation,
        map,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 12,
          fillColor: alertColor,
          fillOpacity: 1,
          strokeColor: "#fff",
          strokeWeight: 3,
        },
        title: "Emergency Location",
        animation: google.maps.Animation.BOUNCE,
      });

      // 500m radius circle around victim
      circleRef.current = new google.maps.Circle({
        strokeColor: alertColor,
        strokeOpacity: 0.6,
        strokeWeight: 2,
        fillColor: alertColor,
        fillOpacity: 0.08,
        map,
        center: victimLocation,
        radius: 500, // meters
      });
    });
  }, [victimLocation]);

  // Update responder marker whenever their location changes
  useEffect(() => {
    if (!responderLocation || !mapInstanceRef.current) return;
    const google = window.google;

    if (responderMarkerRef.current) {
      // Smoothly move existing marker
      responderMarkerRef.current.setPosition(responderLocation);
    } else {
      // Create responder marker for first time
      responderMarkerRef.current = new google.maps.Marker({
        position: responderLocation,
        map: mapInstanceRef.current,
        icon: {
          path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
          scale: 7,
          fillColor: "#22c55e",
          fillOpacity: 1,
          strokeColor: "#fff",
          strokeWeight: 2,
          rotation: 0,
        },
        title: "Responder",
      });
    }
  }, [responderLocation]);

  return (
    <div
      ref={mapRef}
      style={{
        width: "100%",
        height: "400px",
        borderRadius: "12px",
        overflow: "hidden",
      }}
    />
  );
}

// Dark map styling (optional but looks professional)
const darkMapStyles = [
  { elementType: "geometry", stylers: [{ color: "#1a1a2e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9ca3af" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a1a2e" }] },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#2d3748" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0f172a" }],
  },
];