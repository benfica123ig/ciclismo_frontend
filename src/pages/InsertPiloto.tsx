// Página de inserção/edição de Ciclistas (apenas admin).
// Suporta criação de novos ciclistas e edição de existentes (via parâmetro :id na rota).
import React, { useEffect, useState } from "react"; // useEffect adicionado para carregar dados ao editar
import { IonPage, IonContent, IonInput, IonSpinner } from "@ionic/react";
import axios from "axios";
import { useHistory, useParams } from "react-router-dom"; // useParams adicionado para ler o :id da rota
import { motion, AnimatePresence } from "framer-motion";
import Toolbar from "../components/Toolbar";

// Endereços de API possíveis, filtrados para remover valores nulos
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

const FIELDS = [
  { key: "nome",     label: "Nome",         icon: "👤", placeholder: "Ex: Rui Costa",        type: "text"   },
  { key: "numero",   label: "Número",       icon: "#️⃣", placeholder: "Ex: 47",               type: "number" },
  { key: "idade",    label: "Idade",        icon: "🎂", placeholder: "Ex: 32",               type: "number" },
  { key: "ilhanatal",label: "Ilha Natal",   icon: "📍", placeholder: "Ex: Terceira",         type: "text"   },
  { key: "equipa",   label: "Equipa / Bicicleta", icon: "🚴", placeholder: "Ex: Trek Segafredo", type: "text" },
] as const;

type FormKey = typeof FIELDS[number]["key"];

const InsertPiloto: React.FC = () => {
  const history = useHistory();
  const { id } = useParams<{ id?: string }>(); // lê o :id da rota (ex: /edit-piloto/abc123)
  const isEdit = !!id; // true se estiver em modo de edição, false para inserção

  const [formData, setFormData] = useState<Record<FormKey, string>>({
    nome: "", numero: "", idade: "", ilhanatal: "", equipa: "",
  });
  const [errors, setErrors]       = useState<Partial<Record<FormKey, string>>>({});
  const [loading, setLoading]     = useState(false);
  const [fetching, setFetching]   = useState(isEdit); // true enquanto carrega dados do ciclista a editar
  const [success, setSuccess]     = useState(false);

  // Quando em modo de edição, carrega os dados do ciclista da API e pré-preenche o formulário
  useEffect(() => {
    if (!id) return; // em modo de inserção não faz nada
    setFetching(true);
    axios.get<{ nome: string; numero: string; idade: string; ilhanatal: string; carro: string }>(
      `http://localhost:8000/api/ciclistas/${id}` // busca o ciclista pelo ID
    )
      .then((res) => {
        const d = res.data;
        // Preenche os campos do formulário com os dados existentes
        setFormData({
          nome:      d.nome      || "",
          numero:    d.numero    || "",
          idade:     d.idade     || "",
          ilhanatal: d.ilhanatal || "",
          equipa:    d.carro     || "", // "carro" na BD corresponde a "equipa" no formulário
        });
      })
      .catch(() => alert("Erro ao carregar dados do ciclista."))
      .then(() => setFetching(false), () => setFetching(false)); // termina o loading em qualquer caso
  }, [id]);

  const handleChange = (key: FormKey, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<FormKey, string>> = {};
    if (!formData.nome.trim())      next.nome      = "Campo obrigatório";
    if (!formData.numero.trim())    next.numero    = "Campo obrigatório";
    if (!formData.idade.trim())     next.idade     = "Campo obrigatório";
    if (!formData.ilhanatal.trim()) next.ilhanatal = "Campo obrigatório";
    if (!formData.equipa.trim())    next.equipa    = "Campo obrigatório";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      setLoading(true);
      const payload = {
        nome: formData.nome,
        numero: formData.numero,
        idade: formData.idade,
        descricao: "N/A",
        ilhanatal: formData.ilhanatal,
        carro: formData.equipa, // campo "equipa" do formulário mapeado para "carro" na BD
      };

      const token = localStorage.getItem("token"); // token JWT guardado no login
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      if (isEdit) {
        // Modo edição: atualiza o ciclista existente via PUT
        await axios.put(`http://localhost:8000/api/ciclistas/${id}`, payload, { headers });
      } else {
        // Modo inserção: tenta cada URL de API até uma funcionar
        let response = null;
        let lastError: any = null;
        for (const baseUrl of API_BASE_CANDIDATES) {
          try {
            response = await axios.post(`${baseUrl}/api/ciclistas/insert`, payload, { headers });
            break;
          } catch (e: any) { lastError = e; }
        }
        if (!response) throw lastError;
      }

      setSuccess(true);
      setTimeout(() => history.push("/pilotos"), 1200); // redireciona para a lista após sucesso
    } catch (error: any) {
      alert(error?.response?.data?.error || error?.response?.data?.message || (isEdit ? "Erro ao editar ciclista." : "Erro ao inserir ciclista."));
    } finally {
      setLoading(false);
    }
  };

  /* live avatar preview */
  const initials = formData.nome.trim().split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

  return (
    <IonPage style={{ "--background": DS.bg } as any}>
        {/* Título da toolbar muda consoante o modo (inserção ou edição) */}
      <Toolbar title={isEdit ? "Editar Ciclista" : "Novo Ciclista"} showBackButton />
      <IonContent
        style={{
          "--background": DS.bg,
          "--color": DS.text,
          "--padding-start": "16px",
          "--padding-end": "16px",
          "--padding-bottom": "80px",
        } as any}
      >
        {/* Mostra spinner enquanto carrega os dados do ciclista a editar */}
        {fetching ? (
          <div style={{ display: "flex", height: "60vh", alignItems: "center", justifyContent: "center" }}>
            <IonSpinner style={{ "--color": DS.blue } as any} />
          </div>
        ) : (
          <>
        {/* ── Header ── */}
        <div style={{ textAlign: "center", padding: "28px 0 24px" }}>
          {/* Avatar preview */}
          <motion.div
            animate={{ scale: initials ? 1.05 : 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            style={{
              width: 72, height: 72, borderRadius: 20,
              background: initials
                ? `linear-gradient(135deg, ${DS.blue} 0%, #1D4ED8 100%)`
                : DS.surface,
              border: `2px solid ${initials ? DS.blue + "60" : DS.border}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 16px",
              fontSize: initials ? 26 : 32, fontWeight: 900, color: "#fff",
              boxShadow: initials ? `0 8px 28px ${DS.blue}40` : "none",
              transition: "box-shadow 0.3s, border-color 0.3s",
            }}
          >
            {initials || "🚴"}
          </motion.div>

          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", color: DS.blue, margin: "0 0 4px" }}>
            {isEdit ? "Editar" : "Registar"}
          </p>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: DS.text, margin: "0 0 4px", letterSpacing: "-0.5px" }}>
            {formData.nome.trim() || "Novo Ciclista"}
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: DS.text3 }}>{isEdit ? "Atualiza os dados do ciclista" : "Preencha os dados do ciclista"}</p>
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
            padding: "20px 18px",
            marginBottom: 16,
          }}
        >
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
              : `linear-gradient(135deg, ${DS.blue} 0%, #1D4ED8 100%)`,
            borderRadius: 16, cursor: loading || success ? "default" : "pointer",
            color: "#fff", fontSize: 15, fontWeight: 800,
            boxShadow: success
              ? "0 6px 24px rgba(34,197,94,0.4)"
              : "0 6px 24px rgba(59,130,246,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            transition: "background 0.4s, box-shadow 0.4s",
          }}
        >
          {loading ? (
            <IonSpinner name="dots" style={{ "--color": "#fff", width: 22, height: 22 } as any} />
          ) : success ? (
            <>{isEdit ? "✓ Ciclista Atualizado" : "✓ Ciclista Adicionado"}</>
          ) : (
            <>{isEdit ? "💾 Guardar Alterações" : "🚴 Inserir Ciclista"}</>
          )}
        </motion.button>

        <p style={{ textAlign: "center", fontSize: 11, color: DS.text3, marginTop: 12 }}>
          * Campos obrigatórios
        </p>
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default InsertPiloto;
