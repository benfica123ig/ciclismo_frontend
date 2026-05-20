// Página de Suporte ao Utilizador.
// Permite ao utilizador autenticado enviar um ticket de suporte ao administrador.
import React, { useState } from "react";
import { IonContent, IonPage, IonSpinner, IonToast } from "@ionic/react";
import { useIonRouter } from "@ionic/react";
import { motion, AnimatePresence } from "framer-motion";
import apiClient from "../services/api";
import { useAuth } from "../context/AuthContext";
import Toolbar from "../components/Toolbar";

const DS = {
  bg:      "var(--v-bg)",
  surface: "var(--v-surface)",
  surface2:"var(--v-surface-2)",
  border:  "var(--v-border)",
  blue:    "#3B82F6",
  green:   "#22C55E",
  red:     "#EF4444",
  yellow:  "#F59E0B",
  text:    "var(--v-text)",
  text2:   "var(--v-text-2)",
  text3:   "var(--v-text-3)",
};

const FAQS = [
  {
    icon: "🔑",
    pergunta: "Como faço para redefinir a minha palavra-passe?",
    resposta: "Vai à página de login e clica em \"Esqueci a palavra-passe\" para receberes um e-mail de recuperação.",
  },
  {
    icon: "💬",
    pergunta: "Como posso contactar o suporte?",
    resposta: "Preenche o formulário abaixo e um administrador responderá à tua questão assim que possível.",
  },
  {
    icon: "⏱️",
    pergunta: "Quanto tempo demora a resposta?",
    resposta: "A nossa equipa responde tipicamente em 24 a 48 horas úteis.",
  },
  {
    icon: "📱",
    pergunta: "A aplicação funciona sem internet?",
    resposta: "Algumas funcionalidades estão disponíveis offline, mas para dados em tempo real é necessária ligação à internet.",
  },
];

const UserSupport: React.FC = () => {
  const [nome, setNome]           = useState("");
  const [mensagem, setMensagem]   = useState("");
  const [toastMsg, setToastMsg]   = useState("");
  const [toastColor, setToastColor] = useState<"success" | "danger">("success");
  const [loading, setLoading]     = useState(false);
  const [faqAberto, setFaqAberto] = useState<number | null>(null);
  const { isAuthenticated, logout } = useAuth();
  const router = useIonRouter();

  const mostrarToast = (msg: string, tipo: "success" | "danger") => {
    setToastMsg(msg);
    setToastColor(tipo);
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      mostrarToast("Tens de iniciar sessão para enviar um ticket.", "danger");
      router.push("/login");
      return;
    }
    if (!nome.trim() || !mensagem.trim()) {
      mostrarToast("Por favor preenche todos os campos.", "danger");
      return;
    }

    setLoading(true);
    const response = await apiClient.post<{ message: string; ticket: any }>(
      "support/tickets",
      { nome, mensagem }
    );

    if (response.data) {
      mostrarToast("Ticket enviado com sucesso! Responderemos em breve.", "success");
      setNome("");
      setMensagem("");
    } else {
      if (response.error === "Autenticação necessária") {
        mostrarToast("Sessão expirada. Inicia sessão novamente.", "danger");
        logout();
        router.push("/login");
      } else {
        mostrarToast(response.error || "Erro ao enviar ticket.", "danger");
      }
    }
    setLoading(false);
  };

  return (
    <IonPage style={{ "--background": DS.bg } as any}>
      <Toolbar title="Suporte" showBackButton />
      <IonContent
        style={{
          "--background": DS.bg,
          "--color": DS.text,
          "--padding-bottom": "40px",
        } as any}
      >
        <div style={{ maxWidth: 560, margin: "0 auto", padding: "20px 16px 40px" }}>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{ textAlign: "center", marginBottom: 28 }}
          >
            <div style={{ fontSize: 48, marginBottom: 8 }}>🛠️</div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: DS.text }}>
              Central de Suporte
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: DS.text3 }}>
              Estamos aqui para ajudar. Consulta as perguntas frequentes ou envia-nos uma mensagem.
            </p>
          </motion.div>

          {/* FAQ */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            style={{
              background: DS.surface,
              borderRadius: 16,
              border: `1px solid ${DS.border}`,
              overflow: "hidden",
              marginBottom: 24,
            }}
          >
            <div style={{
              padding: "14px 18px",
              borderBottom: `1px solid ${DS.border}`,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}>
              <span style={{ fontSize: 16 }}>❓</span>
              <span style={{ fontWeight: 700, fontSize: 15, color: DS.text }}>
                Perguntas Frequentes
              </span>
            </div>

            {FAQS.map((faq, i) => (
              <div key={i} style={{ borderBottom: i < FAQS.length - 1 ? `1px solid ${DS.border}` : "none" }}>
                <button
                  onClick={() => setFaqAberto(faqAberto === i ? null : i)}
                  style={{
                    width: "100%",
                    background: "none",
                    border: "none",
                    padding: "14px 18px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    cursor: "pointer",
                    gap: 10,
                    textAlign: "left",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 18 }}>{faq.icon}</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: DS.text }}>
                      {faq.pergunta}
                    </span>
                  </div>
                  <span style={{
                    fontSize: 18,
                    color: DS.text3,
                    transform: faqAberto === i ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.25s",
                    flexShrink: 0,
                  }}>
                    ›
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {faqAberto === i && (
                    <motion.div
                      key="answer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      style={{ overflow: "hidden" }}
                    >
                      <p style={{
                        margin: 0,
                        padding: "4px 18px 16px 46px",
                        fontSize: 13,
                        color: DS.text2,
                        lineHeight: 1.6,
                      }}>
                        {faq.resposta}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </motion.div>

          {/* Formulário de Ticket */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            style={{
              background: DS.surface,
              borderRadius: 16,
              border: `1px solid ${DS.border}`,
              overflow: "hidden",
            }}
          >
            <div style={{
              padding: "14px 18px",
              borderBottom: `1px solid ${DS.border}`,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}>
              <span style={{ fontSize: 16 }}>📩</span>
              <span style={{ fontWeight: 700, fontSize: 15, color: DS.text }}>
                Enviar Ticket de Suporte
              </span>
            </div>

            <div style={{ padding: "18px 18px 20px" }}>
              {/* Campo Nome */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: DS.text2, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  👤 O teu nome
                </label>
                <input
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: João Silva"
                  disabled={loading}
                  style={{
                    width: "100%",
                    background: DS.surface2,
                    border: `1.5px solid ${DS.border}`,
                    borderRadius: 10,
                    padding: "12px 14px",
                    fontSize: 14,
                    color: DS.text,
                    outline: "none",
                    boxSizing: "border-box",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = DS.blue)}
                  onBlur={(e) => (e.target.style.borderColor = DS.border)}
                />
              </div>

              {/* Campo Mensagem */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: DS.text2, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  💬 Descreve o teu problema
                </label>
                <textarea
                  value={mensagem}
                  onChange={(e) => setMensagem(e.target.value)}
                  placeholder="Descreve o teu problema com o máximo de detalhe possível..."
                  rows={5}
                  disabled={loading}
                  style={{
                    width: "100%",
                    background: DS.surface2,
                    border: `1.5px solid ${DS.border}`,
                    borderRadius: 10,
                    padding: "12px 14px",
                    fontSize: 14,
                    color: DS.text,
                    outline: "none",
                    resize: "vertical",
                    boxSizing: "border-box",
                    fontFamily: "inherit",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = DS.blue)}
                  onBlur={(e) => (e.target.style.borderColor = DS.border)}
                />
              </div>

              {/* Botão Submeter */}
              <button
                onClick={handleSubmit}
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: loading ? DS.surface2 : DS.blue,
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: loading ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  transition: "background 0.2s, transform 0.1s",
                }}
              >
                {loading ? (
                  <>
                    <IonSpinner name="crescent" style={{ "--color": "#fff", width: 18, height: 18 } as any} />
                    <span>A enviar...</span>
                  </>
                ) : (
                  <>
                    <span>📤</span>
                    <span>Enviar Ticket</span>
                  </>
                )}
              </button>

              <p style={{ margin: "12px 0 0", fontSize: 12, color: DS.text3, textAlign: "center" }}>
                Respondemos em até 48 horas úteis.
              </p>
            </div>
          </motion.div>
        </div>

        <IonToast
          isOpen={!!toastMsg}
          message={toastMsg}
          duration={3500}
          color={toastColor}
          onDidDismiss={() => setToastMsg("")}
        />
      </IonContent>
    </IonPage>
  );
};

export default UserSupport;
