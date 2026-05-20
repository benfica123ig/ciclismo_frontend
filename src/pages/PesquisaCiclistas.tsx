// Página de Pesquisa de Ciclistas.
// Permite procurar ciclistas por nome, equipa ou ilha natal com filtro em tempo real.
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  IonPage,
  IonContent,
  IonSpinner,
  useIonViewWillEnter,
} from "@ionic/react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Toolbar from "../components/Toolbar";

// Interface da estrutura de dados de um ciclista
interface Ciclista {
  _id: string;
  nome: string;
  numero: string;
  idade: string;
  ilhanatal: string;
  carro: string;
  image: string;
}

const POINTS_KEY = "classificacao_ciclistas_points";

const DS = {
  bg:      "var(--v-bg)",
  surface: "var(--v-surface)",
  surface2:"var(--v-surface-2)",
  surface3:"var(--v-surface-3)",
  border:  "var(--v-border)",
  blue:    "#3B82F6",
  red:     "#EF4444",
  green:   "#22C55E",
  yellow:  "#F59E0B",
  text:    "var(--v-text)",
  text2:   "var(--v-text-2)",
  text3:   "var(--v-text-3)",
  gold:    "#FFD700",
};

const AVATAR_COLORS = [
  ["#3B82F6", "#1D4ED8"],
  ["#8B5CF6", "#6D28D9"],
  ["#EC4899", "#BE185D"],
  ["#F59E0B", "#D97706"],
  ["#10B981", "#047857"],
  ["#EF4444", "#B91C1C"],
  ["#06B6D4", "#0E7490"],
];

function getAvatarColors(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join("");
}

const normalize = (v: string) =>
  (v || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

const PesquisaCiclistas: React.FC = () => {
  const [ciclistas, setCiclistas] = useState<Ciclista[]>([]);
  const [pointsById, setPointsById] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Carregar pontos (vitórias) do localStorage
  useEffect(() => {
    const raw = localStorage.getItem(POINTS_KEY);
    if (raw) {
      try { setPointsById(JSON.parse(raw)); } catch { /* ignore */ }
    }
  }, []);

  const fetchCiclistas = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get<Ciclista[]>("http://localhost:8000/api/ciclistas");
      setCiclistas(res.data);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCiclistas(); }, [fetchCiclistas]);
  useIonViewWillEnter(() => { fetchCiclistas(); });

  const filtered = useMemo(() => {
    const q = normalize(search);
    if (!q) return ciclistas;
    return ciclistas.filter(
      (c) =>
        normalize(c.nome).includes(q) ||
        normalize(c.carro).includes(q) ||
        normalize(c.ilhanatal).includes(q)
    );
  }, [ciclistas, search]);

  const sorted = useMemo(
    () => [...filtered].sort((a, b) => (pointsById[b._id] ?? 0) - (pointsById[a._id] ?? 0)),
    [filtered, pointsById]
  );

  if (loading) {
    return (
      <IonPage style={{ "--background": DS.bg } as any}>
        <Toolbar title="Pesquisa de Ciclistas" showBackButton />
        <IonContent style={{ "--background": DS.bg } as any}>
          <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center" }}>
            <IonSpinner style={{ "--color": DS.blue } as any} />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage style={{ "--background": DS.bg } as any}>
      <Toolbar title="Pesquisa de Ciclistas" showBackButton />
      <IonContent
        style={{
          "--background": DS.bg,
          "--color": DS.text,
          "--padding-start": "16px",
          "--padding-end": "16px",
          "--padding-bottom": "100px",
        } as any}
      >
        {/* ── Header ── */}
        <div style={{ textAlign: "center", padding: "28px 0 20px" }}>
          <p style={{
            fontSize: 11, fontWeight: 700, letterSpacing: "3px",
            textTransform: "uppercase", color: DS.blue, margin: "0 0 4px",
          }}>
            Ciclismo
          </p>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: DS.text, margin: "0 0 6px", letterSpacing: "-0.5px" }}>
            Pesquisa de Ciclistas
          </h1>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: `${DS.blue}15`, border: `1px solid ${DS.blue}30`,
            borderRadius: 20, padding: "4px 12px",
          }}>
            <span style={{ fontSize: 14 }}>🔍</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: DS.blue }}>
              {ciclistas.length} ciclista{ciclistas.length !== 1 ? "s" : ""} registados
            </span>
          </div>
        </div>

        {/* ── Search Bar ── */}
        <div style={{
          position: "relative",
          marginBottom: 20,
        }}>
          <span style={{
            position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
            fontSize: 16, zIndex: 1, opacity: 0.5,
          }}>🔍</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar por nome, equipa ou ilha..."
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "12px 16px 12px 40px",
              background: DS.surface2,
              border: `1px solid ${search ? DS.blue : DS.border}`,
              borderRadius: 12,
              color: DS.text,
              fontSize: 15,
              outline: "none",
              transition: "border-color 0.2s",
            }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              style={{
                position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
                background: "transparent", border: "none", cursor: "pointer",
                color: DS.text3, fontSize: 18, lineHeight: 1,
              }}
            >×</button>
          )}
        </div>

        {/* ── Resultados ── */}
        {sorted.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{
              textAlign: "center", padding: "60px 20px",
              color: DS.text3, fontSize: 14,
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 12 }}>🚴</div>
            <p style={{ margin: 0, fontWeight: 600 }}>Nenhum ciclista encontrado</p>
            <p style={{ margin: "6px 0 0", fontSize: 12 }}>
              Tenta pesquisar por outro nome, equipa ou ilha
            </p>
          </motion.div>
        ) : (
          <AnimatePresence initial={false}>
            {sorted.map((c) => {
              const [col1, col2] = getAvatarColors(c.nome);
              const initials = getInitials(c.nome);
              const pontos = pointsById[c._id] ?? 0;
              const isExpanded = expandedId === c._id;

              return (
                <motion.div
                  key={c._id}
                  variants={fadeUp}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  layout
                  onClick={() => setExpandedId(isExpanded ? null : c._id)}
                  style={{
                    background: DS.surface,
                    border: `1px solid ${isExpanded ? DS.blue : DS.border}`,
                    borderRadius: 16,
                    marginBottom: 12,
                    padding: "16px",
                    cursor: "pointer",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                    boxShadow: isExpanded ? `0 0 0 2px ${DS.blue}30` : "none",
                  }}
                >
                  {/* ── Linha principal ── */}
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    {/* Avatar */}
                    <div style={{
                      width: 52, height: 52, borderRadius: "50%", flexShrink: 0,
                      background: `linear-gradient(135deg, ${col1} 0%, ${col2} 100%)`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 18, fontWeight: 800, color: "#fff",
                      boxShadow: `0 4px 12px ${col1}40`,
                    }}>
                      {initials}
                    </div>

                    {/* Info principal */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <div style={{
                          fontSize: 16, fontWeight: 800, color: DS.text,
                          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                        }}>
                          {c.nome}
                        </div>
                        {c.numero && (
                          <span style={{
                            fontSize: 11, fontWeight: 700,
                            color: col1, background: `${col1}18`,
                            borderRadius: 6, padding: "1px 7px",
                            border: `1px solid ${col1}40`, flexShrink: 0,
                          }}>
                            #{c.numero}
                          </span>
                        )}
                      </div>
                      <div style={{
                        fontSize: 12, color: DS.text3, marginTop: 2,
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      }}>
                        {c.carro}
                      </div>
                    </div>

                    {/* Vitórias badge */}
                    <div style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                      background: pontos > 0 ? `${DS.gold}15` : DS.surface2,
                      border: `1px solid ${pontos > 0 ? DS.gold + "50" : DS.border}`,
                      borderRadius: 10, padding: "6px 10px", flexShrink: 0,
                    }}>
                      <span style={{ fontSize: 16 }}>{pontos > 0 ? "🏆" : "—"}</span>
                      <span style={{
                        fontSize: 13, fontWeight: 800,
                        color: pontos > 0 ? DS.gold : DS.text3,
                      }}>
                        {pontos}
                      </span>
                      <span style={{ fontSize: 9, color: DS.text3, fontWeight: 600 }}>pts</span>
                    </div>

                    {/* Chevron */}
                    <span style={{
                      fontSize: 12, color: DS.text3, flexShrink: 0,
                      transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s",
                    }}>▼</span>
                  </div>

                  {/* ── Detalhes expandidos ── */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        key="details"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                        style={{ overflow: "hidden" }}
                      >
                        <div style={{
                          marginTop: 16,
                          paddingTop: 14,
                          borderTop: `1px solid ${DS.border}`,
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: 10,
                        }}>
                          {/* Idade */}
                          <div style={{
                            background: DS.surface2,
                            border: `1px solid ${DS.border}`,
                            borderRadius: 10, padding: "10px 12px",
                          }}>
                            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: DS.text3, marginBottom: 4 }}>
                              Idade
                            </div>
                            <div style={{ fontSize: 20, marginBottom: 2 }}>🎂</div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: DS.text }}>
                              {c.idade} anos
                            </div>
                          </div>

                          {/* Nacionalidade */}
                          <div style={{
                            background: DS.surface2,
                            border: `1px solid ${DS.border}`,
                            borderRadius: 10, padding: "10px 12px",
                          }}>
                            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: DS.text3, marginBottom: 4 }}>
                              Ilha Natal
                            </div>
                            <div style={{ fontSize: 20, marginBottom: 2 }}>🏝️</div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: DS.text }}>
                              {c.ilhanatal}
                            </div>
                          </div>

                          {/* Equipa */}
                          <div style={{
                            background: DS.surface2,
                            border: `1px solid ${DS.border}`,
                            borderRadius: 10, padding: "10px 12px",
                          }}>
                            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: DS.text3, marginBottom: 4 }}>
                              Equipa
                            </div>
                            <div style={{ fontSize: 20, marginBottom: 2 }}>🚴</div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: DS.text }}>
                              {c.carro}
                            </div>
                          </div>

                          {/* Vitórias */}
                          <div style={{
                            background: pontos > 0 ? `${DS.gold}10` : DS.surface2,
                            border: `1px solid ${pontos > 0 ? DS.gold + "40" : DS.border}`,
                            borderRadius: 10, padding: "10px 12px",
                          }}>
                            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: DS.text3, marginBottom: 4 }}>
                              Vitórias
                            </div>
                            <div style={{ fontSize: 20, marginBottom: 2 }}>🏆</div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: pontos > 0 ? DS.gold : DS.text }}>
                              {pontos} ponto{pontos !== 1 ? "s" : ""}
                            </div>
                          </div>

                          {/* Número */}
                          {c.numero && (
                            <div style={{
                              background: `${col1}10`,
                              border: `1px solid ${col1}40`,
                              borderRadius: 10, padding: "10px 12px",
                            }}>
                              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: DS.text3, marginBottom: 4 }}>
                                Número
                              </div>
                              <div style={{ fontSize: 20, marginBottom: 2 }}>#️⃣</div>
                              <div style={{ fontSize: 15, fontWeight: 700, color: col1 }}>
                                #{c.numero}
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        {/* Contador de resultados */}
        {search.trim() !== "" && (
          <div style={{
            textAlign: "center", padding: "16px 0",
            fontSize: 12, color: DS.text3, fontWeight: 600,
          }}>
            {sorted.length} resultado{sorted.length !== 1 ? "s" : ""} para "{search}"
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default PesquisaCiclistas;
