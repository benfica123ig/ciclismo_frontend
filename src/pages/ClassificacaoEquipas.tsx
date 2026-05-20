// Página de Classificação de Equipas.
// Mostra o ranking das equipas com indicadores de medalha (ouro, prata, bronze).
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  IonPage,
  IonContent,
  IonInput,
  IonSpinner,
  useIonViewWillEnter,
} from "@ionic/react";
import axios from "axios";
import { motion } from "framer-motion";
import Toolbar from "../components/Toolbar";
import "./ClassificacaoEquipas.css";

// Interface da estrutura de dados de uma equipa no ranking
interface Equipa {
  _id: string;
  nome: string;
  elementos: string;
}

const POINTS_KEY = "classificacao_equipas_points";

type MedalTier = "gold" | "silver" | "bronze" | "default";

const MEDAL_TIERS: Record<number, { emoji: string; tier: MedalTier }> = {
  0: { emoji: "🥇", tier: "gold" },
  1: { emoji: "🥈", tier: "silver" },
  2: { emoji: "🥉", tier: "bronze" },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } },
};

const ClassificacaoEquipas: React.FC = () => {
  const [equipas, setEquipas]                 = useState<Equipa[]>([]);
  const [pointsById, setPointsById]           = useState<Record<string, number>>({});
  const [draftPointsById, setDraftPointsById] = useState<Record<string, number>>({});
  const [saved, setSaved]                     = useState<Record<string, boolean>>({});
  const [loading, setLoading]                 = useState(true);

  const fetchEquipas = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get<Equipa[]>("http://localhost:8000/api/equipas");
      setEquipas(res.data);
      setDraftPointsById((prev) => {
        const next = { ...prev };
        res.data.forEach((e) => { if (next[e._id] === undefined) next[e._id] = 0; });
        return next;
      });
    } catch { /* network error — silently ignore */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchEquipas(); }, [fetchEquipas]);
  useIonViewWillEnter(() => { fetchEquipas(); loadPoints(); });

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

  useEffect(() => { fetchEquipas(); loadPoints(); }, [fetchEquipas, loadPoints]);

  const ranking = useMemo(() =>
    [...equipas].sort((a, b) => (pointsById[b._id] ?? 0) - (pointsById[a._id] ?? 0)),
    [equipas, pointsById]
  );

  const totalPts = useMemo(() =>
    Object.values(pointsById).reduce((s, v) => s + v, 0),
    [pointsById]
  );

  const handleChange = (id: string, val: string | null | undefined) => {
    const n = Number(val ?? "0");
    setDraftPointsById((prev) => ({ ...prev, [id]: Number.isFinite(n) ? n : 0 }));
  };

  const addPoints = (id: string, delta: number) => {
    setDraftPointsById((prev) => {
      const cur = Number(prev[id] ?? pointsById[id] ?? 0);
      return { ...prev, [id]: Math.max(0, cur + delta) };
    });
  };

  const saveTeam = (id: string) => {
    const next = { ...pointsById, [id]: draftPointsById[id] ?? pointsById[id] ?? 0 };
    setPointsById(next);
    localStorage.setItem(POINTS_KEY, JSON.stringify(next));
    setSaved((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => setSaved((prev) => ({ ...prev, [id]: false })), 1600);
  };

  if (loading) {
    return (
      <IonPage>
        <Toolbar title="Ranking Equipas" showBackButton />
        <IonContent className="ce-content">
          <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center" }}>
            <IonSpinner style={{ "--color": "#3B82F6" } as any} />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <Toolbar title="Ranking Equipas" showBackButton />
      <IonContent className="ce-content">
        <div className="ce-container">

          {/* Header */}
          <div className="ce-header">
            <span className="ce-eyebrow">Classificação</span>
            <h1 className="ce-title">Ranking de Equipas</h1>
            <p className="ce-subtitle">Pontuação total por equipa</p>
          </div>

          {/* Summary chips */}
          <div className="ce-summary">
            <div className="ce-summary-chip">
              <span className="ce-summary-value">{ranking.length}</span>
              <span className="ce-summary-label">Equipas</span>
            </div>
            <div className="ce-summary-chip">
              <span className="ce-summary-value">{totalPts}</span>
              <span className="ce-summary-label">Total Pontos</span>
            </div>
            <div className="ce-summary-chip">
              <span className="ce-summary-value ce-summary-value--leader">{ranking[0] ? ranking[0].nome : "—"}</span>
              <span className="ce-summary-label">Líder</span>
            </div>
          </div>

          {/* List */}
          <motion.div
            className="ce-list"
            variants={stagger}
            initial="hidden"
            animate="show"
          >
            {ranking.map((equipa, index) => {
              const medal = MEDAL_TIERS[index];
              const tier: MedalTier = medal?.tier ?? "default";
              const pts = pointsById[equipa._id] ?? 0;

              return (
                <motion.div
                  key={equipa._id}
                  variants={fadeUp}
                  className={`ce-card ce-card--${tier}`}
                >
                  <div className="ce-card-inner">
                    {/* Top row */}
                    <div className="ce-top-row">
                      {medal ? (
                        <span className="ce-medal-emoji">{medal.emoji}</span>
                      ) : (
                        <div className="ce-badge">{index + 1}</div>
                      )}

                      <div className="ce-info">
                        <p className={`ce-team-name ce-team-name--${tier}`}>{equipa.nome}</p>
                        <p className="ce-members">👥 {equipa.elementos} elementos</p>
                      </div>

                      <div className="ce-pts-display">
                        <span className={`ce-pts-value ce-pts-value--${tier}`}>{pts}</span>
                        <span className="ce-pts-label">PTS</span>
                      </div>
                    </div>

                    <div className="ce-divider" />

                    {/* Controls */}
                    <div className="ce-controls">
                      <button className="ce-btn-stepper" onClick={() => addPoints(equipa._id, -1)}>−</button>

                      <IonInput
                        className="ce-input"
                        type="number"
                        value={draftPointsById[equipa._id] ?? 0}
                        onIonChange={(e) => handleChange(equipa._id, e.detail.value)}
                      />

                      <button className="ce-btn-stepper" onClick={() => addPoints(equipa._id, 1)}>+</button>

                      <motion.button
                        whileTap={{ scale: 0.93 }}
                        className={`ce-btn-save${saved[equipa._id] ? " ce-btn-save--saved" : ""}`}
                        onClick={() => saveTeam(equipa._id)}
                      >
                        {saved[equipa._id] ? "✓ Guardado" : "Guardar"}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Empty state */}
          {ranking.length === 0 && (
            <div className="ce-empty">
              <span className="ce-empty-icon">🏅</span>
              <p className="ce-empty-title">Nenhuma equipa encontrada</p>
              <p className="ce-empty-sub">Verifica a ligação ao servidor</p>
            </div>
          )}

        </div>
      </IonContent>
    </IonPage>
  );
};

export default ClassificacaoEquipas;
