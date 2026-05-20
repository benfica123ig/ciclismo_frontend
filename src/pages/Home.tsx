// Página inicial (dashboard) da aplicação.
// Mostra um hero com o nome da app, estatísticas rápidas e cartões de navegação.
import React from "react";
import { IonContent, IonPage } from "@ionic/react";
import { useHistory } from "react-router-dom";
import { motion } from "framer-motion";
import Toolbar from "../components/Toolbar";

// ── Animation variants ──────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

// ── SVG Icons ───────────────────────────────────────────────────────────────
const CalendarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const MapIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>
    <line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>
  </svg>
);
const RadioIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="2"/>
    <path d="M16.24 7.76a6 6 0 0 1 0 8.49"/><path d="M7.76 16.24a6 6 0 0 1 0-8.49"/>
    <path d="M20.07 3.93a10 10 0 0 1 0 16.14"/><path d="M3.93 20.07a10 10 0 0 1 0-16.14"/>
  </svg>
);
const TrophyIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="8 21 12 17 16 21"/><line x1="12" y1="17" x2="12" y2="11"/>
    <path d="M7 4H17v7a5 5 0 0 1-10 0V4z"/><path d="M7 9H4a2 2 0 0 1-2-2V5h5"/><path d="M17 9h3a2 2 0 0 0 2-2V5h-5"/>
  </svg>
);
const UsersIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const FlagIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>
  </svg>
);
const BikeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/>
    <path d="M15 6a1 1 0 0 0-1-1h-1l-5 8h7"/><path d="M5.5 14l5-8"/>
  </svg>
);

const Home: React.FC = () => {
  const history = useHistory();

  const quickStats = [
    { label: "Ciclistas", value: "—", icon: <BikeIcon />,  color: "#3B82F6" },
    { label: "Equipas",   value: "—", icon: <UsersIcon />, color: "#8B5CF6" },
    { label: "Provas",    value: "—", icon: <FlagIcon />,  color: "#F97316" },
  ];

  const navCards = [
    { label: "Calendário",        desc: "Provas & datas",          icon: <CalendarIcon />, route: "/provas",                  color: "#3B82F6" },
    { label: "Mapa da Prova",     desc: "Percurso do dia",         icon: <MapIcon />,      route: "/prova-dia",               color: "#8B5CF6" },
    { label: "Mapa Interativo",   desc: "Posições em tempo real",  icon: <RadioIcon />,    route: "/mapa-interativo-prova",   color: "#F97316" },
    { label: "Ranking Ciclistas", desc: "Classificação geral",     icon: <TrophyIcon />,   route: "/classificacao-ciclistas", color: "#22C55E" },
    { label: "Ranking Equipas",   desc: "Classificação por equipa",icon: <UsersIcon />,    route: "/classificacao-equipas",   color: "#EC4899" },
    { label: "Vencedor do Dia",   desc: "Resultados",              icon: <FlagIcon />,     route: "/vencedor-dia",            color: "#EAB308" },
  ];

  return (
    <IonPage style={{ "--background": "var(--v-bg)" } as any}>
      <Toolbar title="Início" />
      <IonContent
        style={{
          "--background": "var(--v-bg)",
          "--color": "var(--v-text)",
          "--padding-bottom": "100px",
        } as any}
      >
        <div style={{ padding: "0 16px" }}>

          {/* ── HERO ───────────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            style={{ padding: "28px 0 22px", textAlign: "center", position: "relative" }}
          >
            {/* Glow blob */}
            <div style={{
              position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)",
              width: 200, height: 200,
              background: "radial-gradient(ellipse, rgba(59,130,246,0.13) 0%, transparent 70%)",
              pointerEvents: "none",
            }} />
            <p style={{
              fontSize: 11, fontWeight: 700, letterSpacing: "3px",
              textTransform: "uppercase", color: "#3B82F6", margin: "0 0 10px",
            }}>
              Bem-vindo
            </p>
            <h1 style={{
              fontSize: 32, fontWeight: 900, color: "var(--v-text)",
              margin: "0 0 8px", letterSpacing: "-1px", lineHeight: 1.1,
            }}>
              Ciclismo
            </h1>
            <p style={{ fontSize: 14, color: "var(--v-text-2)", margin: 0, letterSpacing: "0.2px" }}>
              Plataforma oficial de gestão de provas
            </p>
          </motion.div>

          {/* ── CTA BANNER ────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            style={{ marginBottom: 18 }}
          >
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => history.push("/provas")}
              style={{
                display: "block", width: "100%",
                background: "linear-gradient(135deg, #1D4ED8 0%, #3B82F6 45%, #8B5CF6 100%)",
                border: "none", borderRadius: 20,
                padding: "0", cursor: "pointer", overflow: "hidden",
                boxShadow: "0 8px 32px rgba(59,130,246,0.30), 0 2px 8px rgba(0,0,0,0.4)",
              }}
            >
              {/* Shine overlay */}
              <div style={{
                position: "relative", padding: "20px 20px",
                background: "linear-gradient(160deg, rgba(255,255,255,0.07) 0%, transparent 60%)",
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ textAlign: "left" }}>
                    <p style={{
                      fontSize: 10, fontWeight: 700, letterSpacing: "2.5px",
                      textTransform: "uppercase", color: "rgba(255,255,255,0.6)", margin: "0 0 4px",
                    }}>
                      Competições
                    </p>
                    <p style={{ fontSize: 20, fontWeight: 800, color: "#fff", margin: "0 0 3px", letterSpacing: "-0.3px" }}>Ver Provas</p>
                    <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", margin: 0 }}>
                      Calendário, rankings e resultados
                    </p>
                  </div>
                  <div style={{
                    width: 52, height: 52, borderRadius: 14,
                    background: "rgba(255,255,255,0.12)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 26, flexShrink: 0,
                  }}>
                    🏁
                  </div>
                </div>
              </div>
            </motion.button>
          </motion.div>

          {/* ── QUICK STATS ────────────────────────────────────────────── */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 26 }}
          >
            {quickStats.map((s) => (
              <motion.div
                key={s.label}
                variants={fadeUp}
                style={{
                  background: "var(--v-surface)",
                  borderRadius: 16,
                  border: "1px solid var(--v-border)",
                  padding: "14px 8px",
                  textAlign: "center",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* Top accent line */}
                <div style={{
                  position: "absolute", top: 0, left: "20%", right: "20%",
                  height: 2, borderRadius: "0 0 4px 4px",
                  background: s.color,
                }} />
                <div style={{
                  width: 34, height: 34, borderRadius: 10, margin: "0 auto 8px",
                  background: `${s.color}18`,
                  border: `1px solid ${s.color}30`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: s.color,
                }}>
                  {s.icon}
                </div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "var(--v-text)", lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 10, color: "var(--v-text-3)", marginTop: 4, fontWeight: 600, letterSpacing: "0.5px" }}>
                  {s.label}
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* ── SECTION LABEL ──────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.35 }}
            style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}
          >
            <div style={{ width: 3, height: 14, borderRadius: 2, background: "#3B82F6" }} />
            <p style={{
              fontSize: 11, fontWeight: 700, letterSpacing: "2.5px",
              textTransform: "uppercase", color: "var(--v-text-3)", margin: 0,
            }}>
              Acesso Rápido
            </p>
          </motion.div>

          {/* ── NAV GRID ───────────────────────────────────────────────── */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, paddingBottom: 8 }}
          >
            {navCards.map((c) => (
              <motion.button
                key={c.route}
                variants={fadeUp}
                whileTap={{ scale: 0.93 }}
                onClick={() => history.push(c.route)}
                style={{
                  background: "var(--v-surface)",
                  border: "1px solid var(--v-border)",
                  borderRadius: 18,
                  padding: "16px 14px 14px",
                  cursor: "pointer",
                  textAlign: "left",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* Subtle gradient glow in corner */}
                <div style={{
                  position: "absolute", bottom: -20, right: -20,
                  width: 70, height: 70, borderRadius: "50%",
                  background: `radial-gradient(circle, ${c.color}20 0%, transparent 70%)`,
                  pointerEvents: "none",
                }} />
                <div style={{
                  width: 42, height: 42, borderRadius: 13,
                  background: `${c.color}15`,
                  border: `1px solid ${c.color}28`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: c.color, marginBottom: 12,
                }}>
                  {c.icon}
                </div>
                <div style={{
                  fontSize: 13, fontWeight: 700, color: "var(--v-text)",
                  marginBottom: 3, letterSpacing: "-0.2px",
                }}>
                  {c.label}
                </div>
                <div style={{ fontSize: 11, color: "var(--v-text-3)", lineHeight: 1.3 }}>{c.desc}</div>
              </motion.button>
            ))}
          </motion.div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;
