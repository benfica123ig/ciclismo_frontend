// Página de listagem de Ciclistas.
// Permite visualizar, pesquisar, editar e eliminar ciclistas (admin).
import React, { useEffect, useMemo, useState } from "react";
import {
  IonPage,
  IonContent,
  IonAlert,
  IonSpinner,
  IonModal,
  IonInput,
  IonToast,         // adicionado para mostrar mensagens de sucesso/erro ao guardar
  useIonViewWillEnter,
} from "@ionic/react";
import axios from "axios";
import { useHistory } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Toolbar from "../components/Toolbar";

// Interface que define a estrutura de dados de um ciclista
interface Piloto {
  _id: string;
  nome: string;
  numero: string;
  idade: string;
  ilhanatal: string;
  carro: string;
  image: string;
}

const DS = {
  bg:      "var(--v-bg)",
  surface: "var(--v-surface)",
  surface2:"var(--v-surface-2)",
  surface3:"var(--v-surface-3)",
  border:  "var(--v-border)",
  blue:    "#3B82F6",
  red:     "#EF4444",
  green:   "#22C55E",
  text:    "var(--v-text)",
  text2:   "var(--v-text-2)",
  text3:   "var(--v-text-3)",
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

const field: React.CSSProperties = {
  background: DS.surface2,
  border: `1px solid ${DS.border}`,
  borderRadius: 10,
  marginBottom: 10,
};

const FIELD_LABELS: Record<string, string> = {
  nome: "Nome",
  idade: "Idade",
  ilhanatal: "Ilha Natal",
  carro: "Equipa / Bicicleta",
};

const PilotosPage: React.FC = () => {
  const [pilotos, setPilotos]                 = useState<Piloto[]>([]);
  const [loading, setLoading]                 = useState(true);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [pilotoToDelete, setPilotoToDelete]   = useState<string | null>(null);
  const [showEditModal, setShowEditModal]     = useState(false);
  const [pilotoEditando, setPilotoEditando]   = useState<Piloto | null>(null);
  const [saving, setSaving]                   = useState(false);
  const [toast, setToast]                     = useState({ open: false, message: "", color: "danger" }); // feedback visual ao guardar/editar
  const [search, setSearch]                   = useState(""); // texto da barra de pesquisa
  const history = useHistory();

  const storedUser = localStorage.getItem("user");
  let role: string | undefined;
  if (storedUser) {
    try { role = JSON.parse(storedUser)?.role; } catch { localStorage.removeItem("user"); }
  }

  const fetchPilotos = async () => {
    try {
      setLoading(true);
      const res = await axios.get<Piloto[]>("http://localhost:8000/api/ciclistas");
      setPilotos(res.data);
    } catch { /* ignore */ }
    finally  { setLoading(false); }
  };

  useEffect(() => { fetchPilotos(); }, []);
  useIonViewWillEnter(() => { fetchPilotos(); });

  const handleDelete = async () => {
    if (!pilotoToDelete) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:8000/api/ciclistas/${pilotoToDelete}`, {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      setPilotos((prev) => prev.filter((p) => p._id !== pilotoToDelete));
    } catch { /* ignore */ }
    finally {
      setShowDeleteAlert(false);
      setPilotoToDelete(null);
    }
  };

  // Guarda as alterações do ciclista via PUT; mostra toast de sucesso ou erro
  const handleSaveEdit = async () => {
    if (!pilotoEditando) return;
    setSaving(true);
    try {
      const token = localStorage.getItem("token"); // token JWT guardado no login
      await axios.put(`http://localhost:8000/api/ciclistas/${pilotoEditando._id}`, pilotoEditando, {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      // Atualiza a lista local sem precisar de recarregar da API
      setPilotos((prev) => prev.map((p) => (p._id === pilotoEditando._id ? pilotoEditando : p)));
      setToast({ open: true, message: "Ciclista atualizado com sucesso!", color: "success" });
      setShowEditModal(false);
      setPilotoEditando(null);
    } catch (err: any) {
      // Mostra a mensagem de erro devolvida pelo servidor (ex: sem permissão)
      const msg = err?.response?.data?.message || err?.response?.data?.error || "Erro ao guardar alterações";
      setToast({ open: true, message: msg, color: "danger" });
    } finally {
      setSaving(false);
    }
  };

  const normalize = (v: string) =>
    (v || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // Filtra a lista pelo texto da pesquisa (número ou nome); sem pesquisa mostra todos
  const pilotosTerceira = search.trim()
    ? pilotos.filter((p) =>
        normalize(p.numero).includes(normalize(search)) ||
        normalize(p.nome).includes(normalize(search))
      )
    : pilotos;


  if (loading) {
    return (
      <IonPage style={{ "--background": DS.bg } as any}>
        <Toolbar title="Ciclistas" showBackButton />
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
      <Toolbar title="Ciclistas" showBackButton />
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
            Terceira
          </p>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: DS.text, margin: "0 0 6px", letterSpacing: "-0.5px" }}>
            Ciclistas
          </h1>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: `${DS.blue}15`, border: `1px solid ${DS.blue}30`, borderRadius: 20, padding: "4px 12px" }}>
            <span style={{ fontSize: 14 }}>🚴</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: DS.blue }}>
              {pilotosTerceira.length} ciclista{pilotosTerceira.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* ── Barra de pesquisa: filtra ciclistas por número ou nome em tempo real ── */}
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          background: DS.surface, border: `1px solid ${DS.border}`,
          borderRadius: 14, padding: "0 14px", height: 46, marginBottom: 14,
        }}>
          <span style={{ fontSize: 16, flexShrink: 0 }}>🔍</span>
          <input
            type="number"
            value={search}
            onChange={(e) => setSearch(e.target.value)} // atualiza o filtro a cada tecla
            placeholder="Pesquisar por número ou nome…"
            style={{
              flex: 1, background: "transparent", border: "none", outline: "none",
              color: DS.text, fontSize: 14, fontWeight: 600,
            }}
          />
          {/* Botão para limpar a pesquisa — só aparece quando há texto */}
          {search && (
            <button
              onClick={() => setSearch("")}
              style={{ background: "none", border: "none", cursor: "pointer", color: DS.text3, fontSize: 18, padding: 0 }}
            >✕</button>
          )}
        </div>

        {/* ── Insert button (apenas admin) ── */}
        {role === "admin" && (
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => history.push("/insert-ciclista")}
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
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Inserir Ciclista
        </motion.button>
        )}



        {/* ── List ── */}
        <motion.div
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
          initial="hidden"
          animate="show"
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          {pilotosTerceira.map((piloto, index) => {
            const [c1, c2] = getAvatarColors(piloto.nome);
            const initials = piloto.nome.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
            return (
              <motion.div
                key={piloto._id}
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
                      {initials || "🚴"}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: 16, fontWeight: 800, color: DS.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {piloto.nome}
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 5 }}>
                        {piloto.numero && (
                          <span style={{ fontSize: 11, fontWeight: 700, color: c1, background: `${c1}18`, borderRadius: 6, padding: "2px 8px", border: `1px solid ${c1}40` }}>
                            #{piloto.numero}
                          </span>
                        )}
                        <span style={{ fontSize: 11, fontWeight: 600, color: DS.text3, background: DS.surface2, borderRadius: 6, padding: "2px 8px", border: `1px solid ${DS.border}` }}>
                          📍 {piloto.ilhanatal}
                        </span>
                        {piloto.idade && (
                          <span style={{ fontSize: 11, fontWeight: 600, color: DS.text3, background: DS.surface2, borderRadius: 6, padding: "2px 8px", border: `1px solid ${DS.border}` }}>
                            {piloto.idade} anos
                          </span>
                        )}
                        {piloto.carro && (
                          <span style={{ fontSize: 11, fontWeight: 600, color: c1, background: `${c1}15`, borderRadius: 6, padding: "2px 8px", border: `1px solid ${c1}30` }}>
                            {piloto.carro}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Position badge */}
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
                      {/* Botão editar: navega para a página de edição com o ID do ciclista */}
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        onClick={() => history.push(`/edit-piloto/${piloto._id}`)}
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
                        onClick={() => { setPilotoToDelete(piloto._id); setShowDeleteAlert(true); }}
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
        {pilotosTerceira.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: "center", padding: "60px 20px", color: DS.text3 }}
          >
            <div style={{ fontSize: 52, marginBottom: 14 }}>🚴</div>
            <p style={{ fontSize: 16, fontWeight: 700, color: DS.text2, margin: "0 0 6px" }}>
              Nenhum ciclista encontrado
            </p>
            <p style={{ fontSize: 13, color: DS.text3, margin: 0 }}>
              Não há ciclistas da Ilha Terceira registados
            </p>
          </motion.div>
        )}

        {/* Delete alert */}
        <IonAlert
          isOpen={showDeleteAlert}
          onDidDismiss={() => { setShowDeleteAlert(false); setPilotoToDelete(null); }}
          header="Remover Ciclista"
          message="Esta ação não pode ser desfeita. Continuar?"
          buttons={[
            { text: "Cancelar", role: "cancel" },
            { text: "Remover", role: "destructive", handler: handleDelete },
          ]}
        />

        {/* Toast feedback */}
        <IonToast
          isOpen={toast.open}
          onDidDismiss={() => setToast((t) => ({ ...t, open: false }))}
          message={toast.message}
          duration={3000}
          color={toast.color as any}
          position="top"
        />

        {/* Edit Modal */}
        <IonModal isOpen={showEditModal} onDidDismiss={() => { setShowEditModal(false); setPilotoEditando(null); }}>
          <IonPage style={{ "--background": DS.bg } as any}>
            <Toolbar title="Editar Ciclista" showBackButton={false} />
            <IonContent style={{ "--background": DS.bg, "--padding-start": "16px", "--padding-end": "16px", "--padding-top": "20px" } as any}>
              <AnimatePresence>
                {pilotoEditando && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    {/* Modal header */}
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                      {(() => {
                        const [c1, c2] = getAvatarColors(pilotoEditando.nome);
                        const initials = pilotoEditando.nome.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
                        return (
                          <div style={{
                            width: 52, height: 52, borderRadius: 14,
                            background: `linear-gradient(135deg, ${c1}, ${c2})`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 20, fontWeight: 900, color: "#fff",
                            flexShrink: 0, boxShadow: `0 4px 12px ${c1}50`,
                          }}>
                            {initials || "🚴"}
                          </div>
                        );
                      })()}
                      <div>
                        <p style={{ margin: 0, fontSize: 17, fontWeight: 800, color: DS.text }}>{pilotoEditando.nome}</p>
                        <p style={{ margin: 0, fontSize: 12, color: DS.text3 }}>A editar informação do ciclista</p>
                      </div>
                    </div>

                    {(["nome", "idade", "ilhanatal", "carro"] as const).map((f) => (
                      <div key={f} style={{ marginBottom: 14 }}>
                        <p style={{ margin: "0 0 6px", fontSize: 11, fontWeight: 700, color: DS.text3, textTransform: "uppercase", letterSpacing: "1px" }}>
                          {FIELD_LABELS[f]}
                        </p>
                        <IonInput
                          value={pilotoEditando[f]}
                          onIonChange={(e) => setPilotoEditando({ ...pilotoEditando, [f]: e.detail.value || "" })}
                          style={{ ...field, "--color": DS.text, "--padding-start": "14px", "--padding-end": "14px", height: "44px" } as any}
                        />
                      </div>
                    ))}

                    <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSaveEdit}
                        disabled={saving}
                        style={{
                          flex: 1, height: 50, border: "none",
                          background: saving
                            ? DS.surface2
                            : `linear-gradient(135deg, ${DS.green} 0%, #15803d 100%)`,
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
                        onClick={() => { setShowEditModal(false); setPilotoEditando(null); }}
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

export default PilotosPage;
