// Página de inserção/edição de Equipas (apenas admin).
// Suporta criação de novas equipas e edição de existentes.
import React, { useEffect, useState } from "react";
import { IonPage, IonContent, IonInput, IonSpinner } from "@ionic/react";
import { useHistory, useParams } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Toolbar from "../components/Toolbar";

// Endereços de API possíveis
const API_BASE_CANDIDATES = [
  process.env.REACT_APP_API_URL,
  "http://localhost:8000",
  "http://localhost:8001",
].filter((value, index, array): value is string => !!value && array.indexOf(value) === index);

// Extrai o valor de um evento de input do Ionic de forma segura
const readIonicValue = (event: any): string => {
  const v = event?.detail?.value;
  return typeof v === "string" ? v : (typeof event?.target?.value === "string" ? event.target.value : "");
};

const DS = {
  bg:      "var(--v-bg)",
  surface: "var(--v-surface)",
  surface2:"var(--v-surface-2)",
  border:  "var(--v-border)",
  blue:    "#3B82F6",
  green:   "#22C55E",
  red:     "#EF4444",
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

function getTeamColors(name: string): [string, string] {
  if (!name.trim()) return [DS.blue, "#1D4ED8"];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return TEAM_COLORS[h % TEAM_COLORS.length] as [string, string];
}

const FIELDS = [
  { key: "nome",      label: "Nome da Equipa",      icon: "🏆", placeholder: "Ex: Vila Nova",  type: "text"   },
  { key: "elementos", label: "Nº de Elementos",     icon: "👥", placeholder: "Ex: 6",          type: "number" },
] as const;

type FormKey = typeof FIELDS[number]["key"];

const InsertEquipa: React.FC = () => {
  const history = useHistory();
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;

  const [formData, setFormData] = useState<Record<FormKey, string>>({ nome: "", elementos: "" });
  const [errors, setErrors]     = useState<Partial<Record<FormKey, string>>>({});
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [success, setSuccess]   = useState(false);

  useEffect(() => {
    if (!id) return;
    setFetching(true);
    (async () => {
      let loaded = false;
      for (const baseUrl of API_BASE_CANDIDATES) {
        try {
          const res = await axios.get<{ nome: string; elementos: string }>(`${baseUrl}/api/equipas/${id}`);
          setFormData({ nome: res.data.nome || "", elementos: res.data.elementos || "" });
          loaded = true;
          break;
        } catch { /* try next */ }
      }
      if (!loaded) alert("Erro ao carregar dados da equipa.");
      setFetching(false);
    })();
  }, [id]);

  const handleChange = (key: FormKey, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<FormKey, string>> = {};
    if (!formData.nome.trim())      next.nome      = "Campo obrigatório";
    if (!formData.elementos.trim()) next.elementos = "Campo obrigatório";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const payload = {
        nome: formData.nome,
        descricao: "N/A",
        piloto: "N/A",
        copiloto: "N/A",
        carro: "N/A",
        elementos: formData.elementos,
      };

      let response = null;
      let lastError: any = null;
      for (const baseUrl of API_BASE_CANDIDATES) {
        try {
          if (isEdit) {
            response = await axios.put(`${baseUrl}/api/equipas/${id}`, payload, { headers });
          } else {
            response = await axios.post(`${baseUrl}/api/equipas`, payload, { headers });
          }
          break;
        } catch (e: any) { lastError = e; }
      }
      if (!response) throw lastError;

      setSuccess(true);
      setTimeout(() => history.push("/equipas"), 1200);
    } catch (error: any) {
      alert(error?.response?.data?.message || error?.response?.data?.error || (isEdit ? "Erro ao atualizar equipa." : "Erro ao inserir equipa."));
    } finally {
      setLoading(false);
    }
  };

  const [c1, c2] = getTeamColors(formData.nome);
  const initials = formData.nome.trim().split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

  if (fetching) {
    return (
      <IonPage style={{ "--background": DS.bg } as any}>
        <Toolbar title="Editar Equipa" showBackButton />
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
      <Toolbar title={isEdit ? "Editar Equipa" : "Nova Equipa"} showBackButton />
      <IonContent
        style={{
          "--background": DS.bg,
          "--color": DS.text,
          "--padding-start": "16px",
          "--padding-end": "16px",
          "--padding-bottom": "80px",
        } as any}
      >
        {/* ── Header ── */}
        <div style={{ textAlign: "center", padding: "28px 0 24px" }}>
          {/* Live avatar preview */}
          <motion.div
            animate={{ scale: initials ? 1.05 : 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            style={{
              width: 72, height: 72, borderRadius: 20,
              background: initials ? `linear-gradient(135deg, ${c1}, ${c2})` : DS.surface,
              border: `2px solid ${initials ? c1 + "60" : DS.border}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 16px",
              fontSize: initials ? 26 : 32, fontWeight: 900, color: "#fff",
              boxShadow: initials ? `0 8px 28px ${c1}40` : "none",
              transition: "background 0.4s, box-shadow 0.3s, border-color 0.3s",
            }}
          >
            {initials || "🏆"}
          </motion.div>

          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", color: DS.blue, margin: "0 0 4px" }}>
            CRA Ciclismo
          </p>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: DS.text, margin: "0 0 4px", letterSpacing: "-0.5px" }}>
            {formData.nome.trim() || "Nova Equipa"}
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: DS.text3 }}>{isEdit ? "Atualize os dados da equipa" : "Preencha os dados da equipa"}</p>
        </div>

        {/* ── Form card ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          style={{
            background: DS.surface,
            border: `1px solid ${DS.border}`,
            borderRadius: 20,
            overflow: "hidden",
            marginBottom: 16,
          }}
        >
          {/* Accent stripe — updates with team color */}
          <div style={{ height: 3, background: `linear-gradient(90deg, ${c1}, ${c2})`, transition: "background 0.4s" }} />

          <div style={{ padding: "20px 18px" }}>
            {FIELDS.map((field, i) => (
              <div key={field.key} style={{ marginBottom: i < FIELDS.length - 1 ? 18 : 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 7 }}>
                  <span style={{ fontSize: 14 }}>{field.icon}</span>
                  <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: DS.text3, textTransform: "uppercase", letterSpacing: "1px" }}>
                    {field.label}
                  </p>
                  <span style={{ fontSize: 10, color: DS.red, marginLeft: 2 }}>*</span>
                </div>
                <div style={{
                  background: DS.surface2,
                  border: `1.5px solid ${errors[field.key] ? DS.red + "80" : DS.border}`,
                  borderRadius: 12,
                  transition: "border-color 0.2s",
                  overflow: "hidden",
                }}>
                  <IonInput
                    type={field.type as any}
                    value={formData[field.key]}
                    placeholder={field.placeholder}
                    onIonInput={(e) => handleChange(field.key, readIonicValue(e))}
                    style={{
                      "--background": "transparent",
                      "--color": DS.text,
                      "--placeholder-color": DS.text3,
                      "--padding-start": "14px",
                      "--padding-end": "14px",
                      "--padding-top": "12px",
                      "--padding-bottom": "12px",
                      fontSize: "15px",
                      fontWeight: 600,
                    } as any}
                  />
                </div>
                <AnimatePresence>
                  {errors[field.key] && (
                    <motion.p
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 5 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      style={{ margin: 0, fontSize: 11, color: DS.red, fontWeight: 600, paddingLeft: 4 }}
                    >
                      {errors[field.key]}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Submit button ── */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSubmit}
          disabled={loading || success}
          style={{
            width: "100%", height: 54, border: "none",
            background: success
              ? `linear-gradient(135deg, ${DS.green} 0%, #15803d 100%)`
              : `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`,
            borderRadius: 16, cursor: loading || success ? "default" : "pointer",
            color: "#fff", fontSize: 15, fontWeight: 800,
            boxShadow: success
              ? "0 6px 24px rgba(34,197,94,0.4)"
              : `0 6px 24px ${c1}40`,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            transition: "background 0.4s, box-shadow 0.4s",
          }}
        >
          {loading ? (
            <IonSpinner name="dots" style={{ "--color": "#fff", width: 22, height: 22 } as any} />
          ) : success ? (
            <>✓ Equipa Adicionada</>
          ) : (
            <>{isEdit ? "✏️ Guardar Alterações" : "🏆 Adicionar Equipa"}</>
          )}
        </motion.button>

        <p style={{ textAlign: "center", fontSize: 11, color: DS.text3, marginTop: 12 }}>
          * Campos obrigatórios
        </p>
      </IonContent>
    </IonPage>
  );
};

export default InsertEquipa;