// Página de listagem de Equipas.
// Permite visualizar, pesquisar, editar e eliminar equipas (admin).
import React, { useEffect, useState } from "react";
import {
  IonPage,
  IonContent,
  IonAlert,
  IonSpinner,
  IonModal,
  IonInput,
  useIonViewWillEnter,
} from "@ionic/react";
import axios from "axios";
import { useHistory } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Toolbar from "../components/Toolbar";

// Interface que define a estrutura de dados de uma equipa
interface Equipa {
  _id: string;
  nome: string;
  descricao: string;
  piloto: string;
  copiloto: string;
  carro: string;
  elementos: string;
  image: string;
}

const DS = {
  bg:      "var(--v-bg)",
  surface: "var(--v-surface)",
  surface2:"var(--v-surface-2)",
  border:  "var(--v-border)",
  blue:    "#3B82F6",
  red:     "#EF4444",
  green:   "#22C55E",
  text:    "var(--v-text)",
  text2:   "var(--v-text-2)",
  text3:   "var(--v-text-3)",
};

const TEAM_COLORS = [
  ["#3B82F6", "#1D4ED8"],
  ["#8B5CF6", "#6D28D9"],
  ["#F59E0B", "#D97706"],
  ["#10B981", "#047857"],
  ["#EC4899", "#BE185D"],
  ["#EF4444", "#B91C1C"],
  ["#06B6D4", "#0E7490"],
];

function getTeamColors(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return TEAM_COLORS[h % TEAM_COLORS.length];
}

const EDIT_FIELDS = [
  { key: "nome" as keyof Equipa,      label: "Nome",      icon: "🏆" },
  { key: "elementos" as keyof Equipa, label: "Elementos", icon: "👥" },
  { key: "descricao" as keyof Equipa, label: "Descrição", icon: "📝" },
];

const EquipasPage: React.FC = () => {
  const [equipas, setEquipas]                 = useState<Equipa[]>([]);
  const [loading, setLoading]                 = useState(true);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [equipaToDelete, setEquipaToDelete]   = useState<string | null>(null);
  const [showEditModal, setShowEditModal]     = useState(false);
  const [equipaEditando, setEquipaEditando]   = useState<Equipa | null>(null);
  const [saving, setSaving]                   = useState(false);
  const history = useHistory();

  const storedUser = localStorage.getItem("user");
  let role: string | undefined;
  if (storedUser) {
    try { role = JSON.parse(storedUser)?.role; } catch { localStorage.removeItem("user"); }
  }

  const fetchEquipas = async () => {
    try {
      setLoading(true);
      const res = await axios.get<Equipa[]>("http://localhost:8000/api/equipas");
      setEquipas(res.data);
    } catch { /* ignore */ }
    finally  { setLoading(false); }
  };

  useEffect(() => { fetchEquipas(); }, []);
  useIonViewWillEnter(() => { fetchEquipas(); });

  const handleDelete = async () => {
    if (!equipaToDelete) return;
    const token = localStorage.getItem("token");
    try {
      await axios.delete(`http://localhost:8000/api/equipas/${equipaToDelete}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEquipas((prev) => prev.filter((e) => e._id !== equipaToDelete));
    } catch { /* ignore */ }
    finally { setShowDeleteAlert(false); setEquipaToDelete(null); }
  };

  const handleSaveEdit = async () => {
    if (!equipaEditando) return;
    const token = localStorage.getItem("token");
    try {
      setSaving(true);
      await axios.put(`http://localhost:8000/api/equipas/${equipaEditando._id}`, equipaEditando, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEquipas((prev) => prev.map((e) => (e._id === equipaEditando._id ? equipaEditando : e)));
      setShowEditModal(false);
      setEquipaEditando(null);
    } catch { /* ignore */ }
    finally { setSaving(false); }
  };

  const normalize = (v: string) =>
    (v || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");


  if (loading) {
    return (
      <IonPage style={{ "--background": DS.bg } as any}>
        <Toolbar title="Equipas" showBackButton />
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
      <Toolbar title="Equipas" showBackButton />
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
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", color: DS.blue, margin: "0 0 4px" }}>
            Ciclismo
          </p>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: DS.text, margin: "0 0 8px", letterSpacing: "-0.5px" }}>
            Equipas
          </h1>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: `${DS.blue}15`, border: `1px solid ${DS.blue}30`, borderRadius: 20, padding: "4px 12px" }}>
            <span style={{ fontSize: 14 }}>🏆</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: DS.blue }}>
              {equipas.length} equipa{equipas.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* ── Add button (apenas admin) ── */}
        {role === "admin" && (
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => history.push("/insert-equipa")}
          style={{
            width: "100%", height: 50, border: "none",
            background: `linear-gradient(135deg, ${DS.blue} 0%, #1D4ED8 100%)`,
            borderRadius: 14, cursor: "pointer",
            color: "#fff", fontSize: 14, fontWeight: 800,
            marginBottom: 16,
            boxShadow: "0 6px 24px rgba(59,130,246,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}
        >
          <span style={{ fontSize: 18 }}>+</span> Adicionar Equipa
        </motion.button>
        )}

        {/* ── List ── */}
        <motion.div
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
          initial="hidden"
          animate="show"
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          {equipas.map((equipa, index) => {
            const [c1, c2] = getTeamColors(equipa.nome);
            const initials = equipa.nome.trim().split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
            const membros = equipa.elementos ? parseInt(equipa.elementos, 10) : null;

            return (
              <motion.div
                key={equipa._id}
                variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } } }}
                style={{
                  background: DS.surface,
                  border: `1px solid ${DS.border}`,
                  borderRadius: 18,
                  overflow: "hidden",
                }}
              >
                {/* Accent stripe */}
                <div style={{ height: 3, background: `linear-gradient(90deg, ${c1}, ${c2})` }} />

                <div style={{ padding: "14px 16px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    {/* Avatar */}
                    <div style={{
                      width: 50, height: 50, borderRadius: 14,
                      background: `linear-gradient(135deg, ${c1}, ${c2})`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 18, fontWeight: 900, color: "#fff",
                      flexShrink: 0, boxShadow: `0 4px 12px ${c1}50`,
                      letterSpacing: "-0.5px",
                    }}>
                      {initials || "🏆"}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: 16, fontWeight: 800, color: DS.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {equipa.nome}
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 5 }}>
                        {membros !== null && !isNaN(membros) ? (
                          <span style={{ fontSize: 11, fontWeight: 600, color: c1, background: `${c1}15`, borderRadius: 6, padding: "2px 8px", border: `1px solid ${c1}30` }}>
                            👥 {membros} elemento{membros !== 1 ? "s" : ""}
                          </span>
                        ) : (
                          <span style={{ fontSize: 11, fontWeight: 600, color: DS.text3, background: DS.surface2, borderRadius: 6, padding: "2px 8px", border: `1px solid ${DS.border}` }}>
                            Equipa de ciclismo
                          </span>
                        )}
                        {equipa.descricao && equipa.descricao !== "N/A" && equipa.descricao !== "Criada automaticamente" && (
                          <span style={{ fontSize: 11, fontWeight: 500, color: DS.text3, background: DS.surface2, borderRadius: 6, padding: "2px 8px", border: `1px solid ${DS.border}`, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {equipa.descricao}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Index badge */}
                    <div style={{
                      width: 32, height: 32, borderRadius: 10,
                      background: DS.surface2, border: `1px solid ${DS.border}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12, fontWeight: 800, color: DS.text3, flexShrink: 0,
                    }}>
                      {index + 1}
                    </div>
                  </div>

                  {/* Admin actions */}
                  {role === "admin" && (
                    <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        onClick={() => history.push(`/edit-equipa/${equipa._id}`)}
                        style={{
                          flex: 1, height: 38,
                          border: `1px solid ${c1}50`,
                          background: `${c1}18`,
                          borderRadius: 10, cursor: "pointer",
                          color: c1, fontSize: 13, fontWeight: 700,
                          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                        }}
                      >
                        ✏️ Editar
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        onClick={() => { setEquipaToDelete(equipa._id); setShowDeleteAlert(true); }}
                        style={{
                          width: 38, height: 38,
                          border: `1px solid ${DS.red}40`,
                          background: `${DS.red}12`,
                          borderRadius: 10, cursor: "pointer",
                          color: DS.red, fontSize: 16,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        🗑️
                      </motion.button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Empty state */}
        {equipas.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: "center", padding: "60px 20px" }}
          >
            <div style={{ fontSize: 52, marginBottom: 14 }}>🏆</div>
            <p style={{ fontSize: 16, fontWeight: 700, color: DS.text2, margin: "0 0 6px" }}>
              Nenhuma equipa registada
            </p>
            <p style={{ fontSize: 13, color: DS.text3, margin: 0 }}>
              Adicione a primeira equipa acima
            </p>
          </motion.div>
        )}

        {/* Delete alert */}
        <IonAlert
          isOpen={showDeleteAlert}
          onDidDismiss={() => { setShowDeleteAlert(false); setEquipaToDelete(null); }}
          header="Remover Equipa"
          message="Esta ação não pode ser desfeita. Continuar?"
          buttons={[
            { text: "Cancelar", role: "cancel" },
            { text: "Remover", role: "destructive", handler: handleDelete },
          ]}
        />

        {/* Edit Modal */}
        <IonModal isOpen={showEditModal} onDidDismiss={() => { setShowEditModal(false); setEquipaEditando(null); }}>
          <IonPage style={{ "--background": DS.bg } as any}>
            <Toolbar title="Editar Equipa" showBackButton={false} />
            <IonContent style={{ "--background": DS.bg, "--padding-start": "16px", "--padding-end": "16px", "--padding-top": "20px" } as any}>
              <AnimatePresence>
                {equipaEditando && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    {/* Modal header */}
                    {(() => {
                      const [c1, c2] = getTeamColors(equipaEditando.nome);
                      const initials = equipaEditando.nome.trim().split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
                      return (
                        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                          <div style={{
                            width: 52, height: 52, borderRadius: 14,
                            background: `linear-gradient(135deg, ${c1}, ${c2})`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 20, fontWeight: 900, color: "#fff",
                            flexShrink: 0, boxShadow: `0 4px 12px ${c1}50`,
                          }}>
                            {initials || "🏆"}
                          </div>
                          <div>
                            <p style={{ margin: 0, fontSize: 17, fontWeight: 800, color: DS.text }}>{equipaEditando.nome}</p>
                            <p style={{ margin: 0, fontSize: 12, color: DS.text3 }}>A editar informação da equipa</p>
                          </div>
                        </div>
                      );
                    })()}

                    {EDIT_FIELDS.map(({ key, label, icon }) => (
                      <div key={key} style={{ marginBottom: 14 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 7 }}>
                          <span style={{ fontSize: 13 }}>{icon}</span>
                          <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: DS.text3, textTransform: "uppercase", letterSpacing: "1px" }}>{label}</p>
                        </div>
                        <div style={{ background: DS.surface2, border: `1px solid ${DS.border}`, borderRadius: 12, overflow: "hidden" }}>
                          <IonInput
                            value={equipaEditando[key] as string}
                            onIonChange={(e) => setEquipaEditando({ ...equipaEditando, [key]: e.detail.value || "" })}
                            style={{ "--color": DS.text, "--background": "transparent", "--padding-start": "14px", "--padding-end": "14px", "--padding-top": "12px", "--padding-bottom": "12px", fontSize: "15px", fontWeight: 600 } as any}
                          />
                        </div>
                      </div>
                    ))}

                    <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSaveEdit}
                        disabled={saving}
                        style={{
                          flex: 1, height: 50, border: "none",
                          background: saving ? DS.surface2 : `linear-gradient(135deg, ${DS.green} 0%, #15803d 100%)`,
                          borderRadius: 14, cursor: saving ? "default" : "pointer",
                          color: saving ? DS.text3 : "#fff",
                          fontSize: 14, fontWeight: 800,
                          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                          transition: "background 0.3s",
                        }}
                      >
                        {saving ? <IonSpinner name="dots" style={{ "--color": DS.text3, width: 20, height: 20 } as any} /> : "✓ Guardar"}
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => { setShowEditModal(false); setEquipaEditando(null); }}
                        style={{
                          height: 50, paddingInline: 20,
                          border: `1px solid ${DS.border}`,
                          background: "transparent", borderRadius: 14,
                          cursor: "pointer", color: DS.text2, fontSize: 14, fontWeight: 600,
                        }}
                      >
                        Cancelar
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </IonContent>
          </IonPage>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default EquipasPage;
