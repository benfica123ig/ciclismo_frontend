// Página de Classificação de Ciclistas.
// Mostra o ranking dos ciclistas com pontos editáveis (guardados localmente).
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  IonPage,
  IonContent,
  IonInput,
  IonAlert,
  IonSpinner,
  useIonViewWillEnter,
} from "@ionic/react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Toolbar from "../components/Toolbar";

// Interface da estrutura de dados de um ciclista no ranking
interface Ciclista {
  _id: string;
  nome: string;
  idade: string;
  ilhanatal: string;
}

const POINTS_KEY = "classificacao_ciclistas_points";

const DS = {
  bg:       "var(--v-bg)",
  surface:  "var(--v-surface)",
  surface2: "var(--v-surface-2)",
  border:   "var(--v-border)",
  blue:     "#3B82F6",
  green:    "#22C55E",
  red:      "#EF4444",
  text:     "var(--v-text)",
  text2:    "var(--v-text-2)",
  text3:    "var(--v-text-3)",
  gold:     "#FFD700",
  silver:   "#C0C0C0",
  bronze:   "#CD7F32",
};

const MEDAL: Record<number, { emoji: string; color: string; glow: string }> = {
  0: { emoji: "🥇", color: DS.gold,   glow: "rgba(255,215,0,0.2)"   },
  1: { emoji: "🥈", color: DS.silver, glow: "rgba(192,192,192,0.15)" },
  2: { emoji: "🥉", color: DS.bronze, glow: "rgba(205,127,50,0.15)"  },
};

const PODIUM_HEIGHT: Record<number, number> = { 0: 88, 1: 64, 2: 48 };
const PODIUM_ORDER = [1, 0, 2]; // 2nd | 1st | 3rd

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } },
};

const ClassificacaoCiclistas: React.FC = () => {
  const [ciclistas, setCiclistas]             = useState<Ciclista[]>([]);
  const [pointsById, setPointsById]           = useState<Record<string, number>>({});
  const [draftPointsById, setDraftPointsById] = useState<Record<string, number>>({});
  const [loading, setLoading]                 = useState(true);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [ciclistaToDelete, setCiclistaToDelete] = useState<string | null>(null);
  const [savedById, setSavedById]             = useState<Record<string, boolean>>({});
  const [expandedId, setExpandedId]           = useState<string | null>(null);

  const fetchCiclistas = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get<Ciclista[]>("http://localhost:8000/api/ciclistas");
      setCiclistas(response.data);
      setDraftPointsById((prev) => {
        const next = { ...prev };
        response.data.forEach((c) => { if (next[c._id] === undefined) next[c._id] = 0; });
        return next;
      });
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, []);

  const loadPoints = useCallback(() => {
    const raw = localStorage.getItem(POINTS_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setPointsById(parsed);
        setDraftPointsById(parsed);
      } catch { /* ignore */ }
    }
  }, []);

  useEffect(() => { fetchCiclistas(); loadPoints(); }, [fetchCiclistas, loadPoints]);
  useIonViewWillEnter(() => { fetchCiclistas(); loadPoints(); });

  const ranking = useMemo(() =>
    [...ciclistas].sort((a, b) => {
      const diff = (pointsById[b._id] ?? 0) - (pointsById[a._id] ?? 0);
      return diff !== 0 ? diff : a.nome.localeCompare(b.nome, "pt");
    }),
    [ciclistas, pointsById]
  );

  const handlePointsChange = (id: string, value: string | null | undefined) => {
    const n = Number(value ?? "0");
    setDraftPointsById((prev) => ({ ...prev, [id]: Number.isFinite(n) ? n : 0 }));
  };

  const adjustPoints = (id: string, delta: number) => {
    setDraftPointsById((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] ?? 0) + delta) }));
  };

  const saveCyclistPoints = (id: string) => {
    const next = { ...pointsById, [id]: draftPointsById[id] ?? 0 };
    setPointsById(next);
    localStorage.setItem(POINTS_KEY, JSON.stringify(next));
    setSavedById((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => setSavedById((prev) => ({ ...prev, [id]: false })), 1500);
  };

  const handleDelete = async () => {
    if (!ciclistaToDelete) return;
    try {
      await axios.delete(`http://localhost:8000/api/ciclistas/${ciclistaToDelete}`);
      setCiclistas((prev) => prev.filter((c) => c._id !== ciclistaToDelete));
      const nextPoints = { ...pointsById };
      delete nextPoints[ciclistaToDelete];
      setPointsById(nextPoints);
      localStorage.setItem(POINTS_KEY, JSON.stringify(nextPoints));
      setDraftPointsById((prev) => { const d = { ...prev }; delete d[ciclistaToDelete!]; return d; });
      setExpandedId(null);
    } catch { /* ignore */ }
    finally {
      setShowDeleteAlert(false);
      setCiclistaToDelete(null);
    }
  };

  const storedUser = localStorage.getItem("user");
  let role: string | undefined;
  if (storedUser) {
    try { role = JSON.parse(storedUser)?.role; } catch { localStorage.removeItem("user"); }
  }

  if (loading) {
    return (
      <IonPage style={{ "--background": DS.bg } as any}>
        <Toolbar title="Ranking Ciclistas" showBackButton />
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
      <Toolbar title="Ranking Ciclistas" showBackButton />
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
        <div style={{ textAlign: "center", padding: "24px 0 20px" }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", color: DS.blue, margin: "0 0 4px" }}>
            Classificação
          </p>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: DS.text, margin: "0 0 4px", letterSpacing: "-0.5px" }}>
            Ranking de Ciclistas
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: DS.text3 }}>
            {ciclistas.length} ciclista{ciclistas.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* ── Podium Top 3 ── */}
        {ranking.length >= 3 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            style={{
              background: DS.surface,
              border: `1px solid ${DS.border}`,
              borderRadius: 20,
              padding: "20px 12px 0",
              marginBottom: 24,
              overflow: "hidden",
            }}
          >
            <p style={{ textAlign: "center", fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: DS.text3, margin: "0 0 20px" }}>
              Pódio
            </p>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
              {PODIUM_ORDER.map((rankIdx) => {
                const ciclista = ranking[rankIdx];
                const medal    = MEDAL[rankIdx];
                const pts      = pointsById[ciclista?._id] ?? 0;
                const height   = PODIUM_HEIGHT[rankIdx];
                return (
                  <div key={rankIdx} style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ fontSize: rankIdx === 0 ? 28 : 22, marginBottom: 6 }}>{medal.emoji}</div>
                    <p style={{
                      margin: "0 0 2px", fontSize: rankIdx === 0 ? 13 : 12, fontWeight: 800,
                      color: medal.color, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      paddingInline: 4,
                    }}>
                      {ciclista?.nome.split(" ")[0]}
                    </p>
                    <p style={{ margin: "0 0 8px", fontSize: rankIdx === 0 ? 22 : 18, fontWeight: 900, color: medal.color }}>
                      {pts}
                      <span style={{ fontSize: 9, fontWeight: 600, color: DS.text3, textTransform: "uppercase", letterSpacing: "1px", marginLeft: 2 }}>pts</span>
                    </p>
                    <div style={{
                      height,
                      background: `linear-gradient(180deg, ${medal.glow} 0%, ${medal.color}22 100%)`,
                      borderRadius: "8px 8px 0 0",
                      border: `1px solid ${medal.color}33`,
                      borderBottom: "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}>
                      <span style={{ fontSize: rankIdx === 0 ? 20 : 16, fontWeight: 900, color: medal.color, opacity: 0.5 }}>
                        {rankIdx + 1}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── Full ranking list ── */}
        <motion.div
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
          initial="hidden"
          animate="show"
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          {ranking.map((ciclista, index) => {
            const medal      = MEDAL[index];
            const pts        = pointsById[ciclista._id] ?? 0;
            const isExpanded = expandedId === ciclista._id;
            const isSaved    = savedById[ciclista._id];

            return (
              <motion.div key={ciclista._id} variants={fadeUp}>
                {/* Card row */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : ciclista._id)}
                  style={{
                    background: medal
                      ? `linear-gradient(135deg, ${medal.glow} 0%, ${DS.surface} 100%)`
                      : DS.surface,
                    border: `1px solid ${medal ? medal.color + "44" : DS.border}`,
                    borderRadius: isExpanded ? "16px 16px 0 0" : 16,
                    padding: "14px 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    cursor: "pointer",
                    boxShadow: medal ? `0 4px 20px ${medal.glow}` : "none",
                    transition: "border-radius 0.2s",
                  }}
                >
                  {/* Position badge */}
                  {medal ? (
                    <span style={{ fontSize: 26, flexShrink: 0 }}>{medal.emoji}</span>
                  ) : (
                    <div style={{
                      width: 36, height: 36, borderRadius: "50%",
                      background: DS.surface2, border: `1px solid ${DS.border}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 13, fontWeight: 800, color: DS.text3, flexShrink: 0,
                    }}>
                      {index + 1}
                    </div>
                  )}

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: medal ? medal.color : DS.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {ciclista.nome}
                    </p>
                    <p style={{ margin: 0, fontSize: 12, color: DS.text3 }}>
                      {ciclista.ilhanatal}{ciclista.idade ? ` · ${ciclista.idade} anos` : ""}
                    </p>
                  </div>

                  {/* Points */}
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <p style={{ margin: 0, fontSize: 20, fontWeight: 900, color: medal ? medal.color : DS.text }}>{pts}</p>
                    <p style={{ margin: 0, fontSize: 9, color: DS.text3, textTransform: "uppercase", letterSpacing: "0.5px" }}>pts</p>
                  </div>

                  {/* Chevron */}
                  <div style={{
                    color: DS.text3, fontSize: 11, flexShrink: 0,
                    transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s",
                  }}>▼</div>
                </div>

                {/* Expanded edit panel */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                      style={{ overflow: "hidden" }}
                    >
                      <div style={{
                        background: DS.surface2,
                        border: `1px solid ${DS.border}`,
                        borderTop: "none",
                        borderRadius: "0 0 16px 16px",
                        padding: "14px 14px 16px",
                      }}>
                        <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: DS.text3 }}>
                          Editar Pontos
                        </p>
                        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: role === "admin" ? 10 : 0 }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); adjustPoints(ciclista._id, -1); }}
                            style={{ width: 38, height: 38, borderRadius: 10, border: `1px solid ${DS.border}`, background: DS.surface, color: DS.text2, fontSize: 20, cursor: "pointer", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
                          >−</button>

                          <IonInput
                            type="number"
                            value={draftPointsById[ciclista._id] ?? 0}
                            onIonChange={(e) => { e.stopPropagation(); handlePointsChange(ciclista._id, e.detail.value); }}
                            onClick={(e) => e.stopPropagation()}
                            style={{ "--background": DS.surface, "--color": DS.text, "--border-radius": "10px", "--padding-start": "8px", "--padding-end": "8px", flex: 1, fontWeight: 800, fontSize: 16, border: `1px solid ${DS.border}`, borderRadius: 10, textAlign: "center" } as any}
                          />

                          <button
                            onClick={(e) => { e.stopPropagation(); adjustPoints(ciclista._id, 1); }}
                            style={{ width: 38, height: 38, borderRadius: 10, border: `1px solid ${DS.border}`, background: DS.surface, color: DS.text2, fontSize: 20, cursor: "pointer", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
                          >+</button>

                          <motion.button
                            whileTap={{ scale: 0.94 }}
                            onClick={(e) => { e.stopPropagation(); saveCyclistPoints(ciclista._id); }}
                            style={{
                              height: 38, paddingInline: 16, border: "none", flexShrink: 0,
                              background: isSaved
                                ? `linear-gradient(135deg, ${DS.green} 0%, #15803d 100%)`
                                : `linear-gradient(135deg, ${DS.blue} 0%, #1D4ED8 100%)`,
                              borderRadius: 10, cursor: "pointer",
                              color: "#fff", fontSize: 12, fontWeight: 800,
                              whiteSpace: "nowrap", transition: "background 0.3s",
                            }}
                          >
                            {isSaved ? "✓ Guardado" : "Guardar"}
                          </motion.button>
                        </div>

                        {role === "admin" && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setCiclistaToDelete(ciclista._id); setShowDeleteAlert(true); }}
                            style={{ width: "100%", height: 36, border: `1px solid ${DS.red}40`, background: `${DS.red}15`, borderRadius: 10, cursor: "pointer", color: DS.red, fontSize: 12, fontWeight: 700 }}
                          >
                            Remover Ciclista
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Empty state */}
        {ciclistas.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 20px", color: DS.text3 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🚴</div>
            <p style={{ fontSize: 15, fontWeight: 600 }}>Nenhum ciclista encontrado</p>
          </div>
        )}

        <IonAlert
          isOpen={showDeleteAlert}
          onDidDismiss={() => { setShowDeleteAlert(false); setCiclistaToDelete(null); }}
          header="Remover Ciclista"
          message="Esta ação não pode ser desfeita. Confirma?"
          buttons={[
            { text: "Cancelar", role: "cancel" },
            { text: "Remover", role: "destructive", handler: handleDelete },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default ClassificacaoCiclistas;
