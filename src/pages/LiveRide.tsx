// Página de Percurso em Direto (Live Ride).
// Permite ao utilizador iniciar, pausar e parar uma corrida, registando o percurso GPS no mapa.
import React, { useState, useEffect, useRef, useCallback } from "react";
import { IonPage, IonContent } from "@ionic/react";
import { MapContainer, TileLayer, Polyline, CircleMarker, useMap } from "react-leaflet";
import { motion, AnimatePresence } from "framer-motion";
import { useHistory } from "react-router-dom";
import "leaflet/dist/leaflet.css";

// â”€â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
type RideStatus = "idle" | "active" | "paused" | "stopped";
interface Coord { lat: number; lng: number }

// â”€â”€â”€ Design tokens â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const DS = {
  bg:       "var(--v-bg)",
  surface:  "var(--v-surface)",
  surface2: "var(--v-surface-2)",
  surface3: "var(--v-surface-3)",
  border:   "var(--v-border)",
  blue:     "#3B82F6",
  orange:   "#F97316",
  green:    "#22C55E",
  red:      "#EF4444",
  text:     "var(--v-text)",
  text2:    "var(--v-text-2)",
  text3:    "var(--v-text-3)",
};

// â”€â”€â”€ Haversine distance in meters â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function haversine(a: Coord, b: Coord): number {
  const R = 6371000;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

// â”€â”€â”€ Format helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
function formatDist(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}
function mpsToKph(mps: number): number {
  return Math.round(mps * 3.6 * 10) / 10;
}

// â”€â”€â”€ Sub-component: keeps map centred on latest position â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const MapCamera: React.FC<{ center: Coord }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
  }, [center, map]);
  return null;
};

// â”€â”€â”€ GPS simulation seed â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Porto, Portugal (Parque da Cidade area)
const BASE_COORD: Coord = { lat: 41.1579, lng: -8.6291 };
const SIM_HEADING = 0.00007; // ~8 m/tick northward
const SIM_SPREAD = 0.00003;  // lateral noise

function nextSimCoord(prev: Coord): Coord {
  return {
    lat: prev.lat + SIM_HEADING + (Math.random() - 0.3) * SIM_SPREAD,
    lng: prev.lng + (Math.random() - 0.5) * SIM_SPREAD * 0.6,
  };
}

// â”€â”€â”€ Pulse ring animation for idle button â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const pulse = {
  animate: {
    scale: [1, 1.15, 1],
    opacity: [0.6, 0, 0.6],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
};

// â”€â”€â”€ Main Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const LiveRide: React.FC = () => {
  const history = useHistory();

  // State
  const [status, setStatus]       = useState<RideStatus>("idle");
  const [elapsed, setElapsed]     = useState(0);          // seconds
  const [distance, setDistance]   = useState(0);          // meters
  const [speed, setSpeed]         = useState(0);          // km/h
  const [maxSpeed, setMaxSpeed]   = useState(0);
  const [avgSpeed, setAvgSpeed]   = useState(0);
  const [elevation, setElevation] = useState(0);          // fake cumulative m
  const [route, setRoute]         = useState<Coord[]>([BASE_COORD]);
  const [mapCenter, setMapCenter] = useState<Coord>(BASE_COORD);

  // Refs
  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  const gpsRef      = useRef<ReturnType<typeof setInterval> | null>(null);
  const totalDistRef = useRef(0);
  const speedSamples = useRef<number[]>([]);
  const lastCoordRef  = useRef<Coord>(BASE_COORD);
  const elapsedRef    = useRef(0);

  // â”€â”€ Tick helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const startTimerTick = useCallback(() => {
    timerRef.current = setInterval(() => {
      elapsedRef.current += 1;
      setElapsed(e => e + 1);
    }, 1000);
  }, []);

  const startGpsTick = useCallback(() => {
    gpsRef.current = setInterval(() => {
      const prev  = lastCoordRef.current;
      const next  = nextSimCoord(prev);
      const dist  = haversine(prev, next);          // meters this tick
      const kph   = mpsToKph(dist);                 // speed km/h

      totalDistRef.current += dist;
      speedSamples.current.push(kph);
      lastCoordRef.current = next;

      const avg = speedSamples.current.reduce((a, b) => a + b, 0) / speedSamples.current.length;

      setRoute(r => [...r, next]);
      setMapCenter(next);
      setDistance(totalDistRef.current);
      setSpeed(kph);
      setMaxSpeed(prev => Math.max(prev, kph));
      setAvgSpeed(Math.round(avg * 10) / 10);
      setElevation(prev => prev + (Math.random() > 0.5 ? 1 : 0));   // ~0.5 m/s gain
    }, 1000);
  }, []);

  const clearTicks = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (gpsRef.current)   clearInterval(gpsRef.current);
  }, []);

  // â”€â”€ Actions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleStart = () => {
    lastCoordRef.current = BASE_COORD;
    setStatus("active");
    startTimerTick();
    startGpsTick();
  };

  const handlePause = () => {
    clearTicks();
    setStatus("paused");
  };

  const handleResume = () => {
    setStatus("active");
    startTimerTick();
    startGpsTick();
  };

  const handleStop = () => {
    clearTicks();
    setStatus("stopped");
  };

  const handleDiscard = () => {
    clearTicks();
    setStatus("idle");
    setElapsed(0); setDistance(0); setSpeed(0);
    setMaxSpeed(0); setAvgSpeed(0); setElevation(0);
    setRoute([BASE_COORD]);
    setMapCenter(BASE_COORD);
    totalDistRef.current = 0;
    speedSamples.current = [];
    elapsedRef.current = 0;
    lastCoordRef.current = BASE_COORD;
  };

  useEffect(() => () => clearTicks(), [clearTicks]);

  const routeLatLng = route.map(c => [c.lat, c.lng] as [number, number]);

  // â”€â”€ Computed classes â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const isRiding = status === "active";
  const isPaused = status === "paused";
  const isStopped = status === "stopped";
  const isIdle = status === "idle";

  return (
    <IonPage style={{ "--background": DS.bg } as any}>
      <IonContent
        fullscreen
        scrollY={false}
        style={{ "--background": DS.bg, "--overflow": "hidden" } as any}
      >
        <div style={{ height: "100%", display: "flex", flexDirection: "column", background: DS.bg, position: "relative", overflow: "hidden" }}>

          {/* â”€â”€ TOP HEADER â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4 }}
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "52px 20px 12px",
              background: isRiding ? "transparent" : DS.surface,
              borderBottom: isRiding ? "none" : `1px solid ${DS.border}`,
              position: "relative", zIndex: 10,
              transition: "background 0.4s ease",
            }}
          >
            <button
              onClick={() => history.goBack()}
              style={{ background: "none", border: "none", color: DS.text2, cursor: "pointer", padding: "8px", borderRadius: "50%", display: "flex", alignItems: "center" }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <div style={{ textAlign: "center" }}>
              <AnimatePresence>
                <motion.p
                  key={status}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25 }}
                  style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase",
                    color: isRiding ? DS.green : isPaused ? DS.orange : DS.blue }}
                >
                  {isIdle ? "Live Ride" : isRiding ? "â— A Gravar" : isPaused ? "â¸ Pausado" : "Treino ConcluÃ­do"}
                </motion.p>
              </AnimatePresence>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: DS.text, letterSpacing: "-0.5px" }}>
                CRA Ciclismo
              </p>
            </div>

            {/* GPS indicator */}
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <motion.div
                animate={isRiding ? { opacity: [1, 0.2, 1] } : { opacity: 0.3 }}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{ width: 8, height: 8, borderRadius: "50%", background: isRiding ? DS.green : DS.text3 }}
              />
              <span style={{ fontSize: 10, color: DS.text3, fontWeight: 600 }}>GPS</span>
            </div>
          </motion.div>

          {/* â”€â”€ BODY â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

            {/* IDLE STATE */}
            <AnimatePresence>
              {isIdle && (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 32px", gap: 32 }}
                >
                  {/* Cycling icon */}
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                    style={{ fontSize: 72 }}
                  >
                    ðŸš´
                  </motion.div>

                  <div style={{ textAlign: "center" }}>
                    <h2 style={{ margin: "0 0 8px", fontSize: 26, fontWeight: 800, color: DS.text }}>Pronto para treinar?</h2>
                    <p style={{ margin: 0, fontSize: 14, color: DS.text2, lineHeight: 1.5 }}>
                      Rastreio GPS em tempo real, velocidade, distÃ¢ncia e muito mais.
                    </p>
                  </div>

                  {/* Pre-ride quick stats */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, width: "100%", maxWidth: 340 }}>
                    {[
                      { icon: "ðŸ“", label: "GPS", val: "Pronto" },
                      { icon: "ðŸŒ¡ï¸", label: "Temp", val: "18Â°C" },
                      { icon: "ðŸ’¨", label: "Vento", val: "12 km/h" },
                    ].map(s => (
                      <div key={s.label} style={{ background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 12, padding: "12px 8px", textAlign: "center" }}>
                        <div style={{ fontSize: 20, marginBottom: 4 }}>{s.icon}</div>
                        <div style={{ fontSize: 11, color: DS.text3, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>{s.label}</div>
                        <div style={{ fontSize: 13, color: DS.text, fontWeight: 700 }}>{s.val}</div>
                      </div>
                    ))}
                  </div>

                  {/* Big START button with pulse ring */}
                  <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <motion.div
                      variants={pulse}
                      animate="animate"
                      style={{ position: "absolute", width: 100, height: 100, borderRadius: "50%", background: DS.orange, pointerEvents: "none" }}
                    />
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      whileHover={{ scale: 1.04 }}
                      onClick={handleStart}
                      style={{
                        width: 88, height: 88, borderRadius: "50%", border: "none",
                        background: `linear-gradient(135deg, ${DS.orange} 0%, #ea580c 100%)`,
                        cursor: "pointer", display: "flex", flexDirection: "column",
                        alignItems: "center", justifyContent: "center", gap: 2,
                        boxShadow: `0 0 32px rgba(249,115,22,0.5)`,
                        position: "relative", zIndex: 1,
                      }}
                    >
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                      <span style={{ fontSize: 10, fontWeight: 800, color: "#fff", letterSpacing: "1px", textTransform: "uppercase" }}>Iniciar</span>
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ACTIVE / PAUSED STATE */}
            <AnimatePresence>
              {(isRiding || isPaused) && (
                <motion.div
                  key="riding"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ flex: 1, display: "flex", flexDirection: "column" }}
                >
                  {/* MAP */}
                  <div style={{ flex: "0 0 45%", position: "relative", overflow: "hidden" }}>
                    <MapContainer
                      center={[mapCenter.lat, mapCenter.lng]}
                      zoom={16}
                      zoomControl={false}
                      style={{ height: "100%", width: "100%" }}
                      attributionControl={false}
                    >
                      <TileLayer
                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                      />
                      {routeLatLng.length > 1 && (
                        <Polyline
                          positions={routeLatLng}
                          pathOptions={{ color: "#3B82F6", weight: 4, opacity: 0.9 }}
                        />
                      )}
                      {routeLatLng.length > 0 && (
                        <CircleMarker
                          center={routeLatLng[routeLatLng.length - 1]}
                          radius={8}
                          pathOptions={{ color: "#fff", weight: 3, fillColor: "#3B82F6", fillOpacity: 1 }}
                        />
                      )}
                      <MapCamera center={mapCenter} />
                    </MapContainer>

                    {/* Map overlay: PAUSED badge */}
                    {isPaused && (
                      <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 500 }}>
                        <motion.div
                          animate={{ opacity: [1, 0.4, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          style={{ background: DS.orange, borderRadius: 12, padding: "10px 24px" }}
                        >
                          <span style={{ color: "#fff", fontWeight: 800, fontSize: 16, letterSpacing: "2px", textTransform: "uppercase" }}>Pausado</span>
                        </motion.div>
                      </div>
                    )}
                  </div>

                  {/* BOTTOM PANEL */}
                  <div style={{ flex: 1, background: DS.bg, display: "flex", flexDirection: "column", padding: "0 20px 24px" }}>

                    {/* ELAPSED TIME */}
                    <div style={{ textAlign: "center", padding: "10px 0 4px" }}>
                      <span style={{ fontSize: 11, color: DS.text3, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase" }}>Tempo</span>
                      <motion.div
                        key={elapsed}
                        initial={{ scale: 0.95 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.1 }}
                        style={{ fontSize: 38, fontWeight: 900, color: DS.text, letterSpacing: "-1px", lineHeight: 1 }}
                      >
                        {formatTime(elapsed)}
                      </motion.div>
                    </div>

                    {/* BIG SPEED */}
                    <div style={{ textAlign: "center", padding: "8px 0" }}>
                      <AnimatePresence>
                        <motion.div
                          key={speed}
                          initial={{ opacity: 0.6, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                          style={{ display: "inline-block" }}
                        >
                          <span style={{ fontSize: 80, fontWeight: 900, color: isRiding ? DS.blue : DS.text3, lineHeight: 1, letterSpacing: "-4px" }}>
                            {speed.toFixed(1)}
                          </span>
                          <span style={{ fontSize: 18, fontWeight: 700, color: DS.text2, marginLeft: 4 }}>km/h</span>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* 4-STAT ROW */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
                      {[
                        { label: "DistÃ¢ncia", val: formatDist(distance), color: DS.text },
                        { label: "MÃ©d. km/h", val: avgSpeed.toFixed(1), color: DS.green },
                        { label: "MÃ¡x. km/h", val: maxSpeed.toFixed(1), color: DS.orange },
                        { label: "ElevaÃ§Ã£o", val: `${elevation}m`, color: "#8B5CF6" },
                      ].map(s => (
                        <motion.div
                          key={s.label}
                          whileTap={{ scale: 0.97 }}
                          style={{ background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 10, padding: "10px 4px", textAlign: "center" }}
                        >
                          <div style={{ fontSize: 13, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.val}</div>
                          <div style={{ fontSize: 9, color: DS.text3, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: 3 }}>{s.label}</div>
                        </motion.div>
                      ))}
                    </div>

                    {/* CONTROLS */}
                    <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                      {isRiding && (
                        <>
                          <motion.button
                            whileTap={{ scale: 0.92 }}
                            whileHover={{ scale: 1.04 }}
                            onClick={handlePause}
                            style={{
                              flex: 1, height: 52, border: `1px solid ${DS.orange}`,
                              background: "transparent", borderRadius: 14, cursor: "pointer",
                              color: DS.orange, fontSize: 13, fontWeight: 800,
                              letterSpacing: "1px", textTransform: "uppercase",
                              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                            }}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                              <rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />
                            </svg>
                            Pausar
                          </motion.button>

                          <motion.button
                            whileTap={{ scale: 0.92 }}
                            whileHover={{ scale: 1.04 }}
                            onClick={handleStop}
                            style={{
                              flex: 1, height: 52, border: "none",
                              background: `linear-gradient(135deg, ${DS.red} 0%, #b91c1c 100%)`,
                              borderRadius: 14, cursor: "pointer",
                              color: "#fff", fontSize: 13, fontWeight: 800,
                              letterSpacing: "1px", textTransform: "uppercase",
                              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                              boxShadow: "0 4px 16px rgba(239,68,68,0.35)",
                            }}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                              <rect x="5" y="5" width="14" height="14" rx="2" />
                            </svg>
                            Terminar
                          </motion.button>
                        </>
                      )}

                      {isPaused && (
                        <>
                          <motion.button
                            whileTap={{ scale: 0.92 }}
                            whileHover={{ scale: 1.04 }}
                            onClick={handleResume}
                            style={{
                              flex: 1, height: 52, border: "none",
                              background: `linear-gradient(135deg, ${DS.green} 0%, #15803d 100%)`,
                              borderRadius: 14, cursor: "pointer",
                              color: "#fff", fontSize: 13, fontWeight: 800,
                              letterSpacing: "1px", textTransform: "uppercase",
                              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                              boxShadow: "0 4px 16px rgba(34,197,94,0.35)",
                            }}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                            Retomar
                          </motion.button>

                          <motion.button
                            whileTap={{ scale: 0.92 }}
                            whileHover={{ scale: 1.04 }}
                            onClick={handleStop}
                            style={{
                              flex: 1, height: 52, border: "none",
                              background: `linear-gradient(135deg, ${DS.red} 0%, #b91c1c 100%)`,
                              borderRadius: 14, cursor: "pointer",
                              color: "#fff", fontSize: 13, fontWeight: 800,
                              letterSpacing: "1px", textTransform: "uppercase",
                              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                              boxShadow: "0 4px 16px rgba(239,68,68,0.35)",
                            }}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                              <rect x="5" y="5" width="14" height="14" rx="2" />
                            </svg>
                            Terminar
                          </motion.button>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* STOPPED / SUMMARY STATE */}
            <AnimatePresence>
              {isStopped && (
                <motion.div
                  key="summary"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
                  style={{ flex: 1, display: "flex", flexDirection: "column", padding: "20px 20px 32px", overflowY: "auto" }}
                >
                  {/* Trophy + title */}
                  <div style={{ textAlign: "center", marginBottom: 24 }}>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 18 }}
                      style={{ fontSize: 56, marginBottom: 8 }}
                    >
                      ðŸ†
                    </motion.div>
                    <h2 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 900, color: DS.text }}>Treino ConcluÃ­do!</h2>
                    <p style={{ margin: 0, fontSize: 13, color: DS.text2 }}>Excelente esforÃ§o. Aqui estÃ¡ o teu resumo.</p>
                  </div>

                  {/* Key stat highlight: distance */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    style={{
                      background: `linear-gradient(135deg, ${DS.blue} 0%, #1D4ED8 100%)`,
                      borderRadius: 20, padding: "20px 24px", marginBottom: 16,
                      boxShadow: "0 8px 32px rgba(59,130,246,0.3)",
                    }}
                  >
                    <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.7)", letterSpacing: "2px", textTransform: "uppercase" }}>DistÃ¢ncia Total</p>
                    <p style={{ margin: 0, fontSize: 48, fontWeight: 900, color: "#fff", letterSpacing: "-1px" }}>
                      {(distance / 1000).toFixed(2)} <span style={{ fontSize: 18, fontWeight: 700 }}>km</span>
                    </p>
                  </motion.div>

                  {/* Stats grid */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
                    {[
                      { icon: "â±ï¸", label: "Tempo", val: formatTime(elapsed) },
                      { icon: "âš¡", label: "Vel. MÃ©dia", val: `${avgSpeed} km/h` },
                      { icon: "ðŸš€", label: "Vel. MÃ¡xima", val: `${maxSpeed} km/h` },
                      { icon: "â›°ï¸", label: "ElevaÃ§Ã£o", val: `${elevation} m` },
                    ].map((s, i) => (
                      <motion.div
                        key={s.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 + i * 0.07 }}
                        style={{ background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 14, padding: "16px 14px" }}
                      >
                        <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: DS.text }}>{s.val}</div>
                        <div style={{ fontSize: 10, color: DS.text3, fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px" }}>{s.label}</div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Action buttons */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    style={{ display: "flex", gap: 10, flexDirection: "column" }}
                  >
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      whileHover={{ scale: 1.02 }}
                      style={{
                        height: 54, border: "none",
                        background: `linear-gradient(135deg, ${DS.blue} 0%, #1D4ED8 100%)`,
                        borderRadius: 16, cursor: "pointer",
                        color: "#fff", fontSize: 15, fontWeight: 800,
                        letterSpacing: "0.5px",
                        boxShadow: "0 4px 20px rgba(59,130,246,0.4)",
                      }}
                    >
                      ðŸ’¾  Guardar Atividade
                    </motion.button>

                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={handleDiscard}
                      style={{
                        height: 46, border: `1px solid ${DS.border}`,
                        background: "transparent",
                        borderRadius: 14, cursor: "pointer",
                        color: DS.text3, fontSize: 13, fontWeight: 600,
                      }}
                    >
                      Descartar
                    </motion.button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default LiveRide;
