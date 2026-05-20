// Página de Gestão de Suporte (apenas admin).
// Permite ao administrador visualizar tickets, responder e alterar o estado de cada ticket.
import React, { useEffect, useState } from "react";
import {
  IonContent,
  IonPage,
  IonModal,
  IonToast,
  useIonRouter,
  IonSpinner,
} from "@ionic/react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import apiClient from "../services/api";
import { Ticket } from "../models/ticket";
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

const badgeStyle = (status: string): React.CSSProperties => ({
  display: "inline-block",
  padding: "3px 10px",
  borderRadius: 20,
  fontSize: 11,
  fontWeight: 700,
  background: status === "resolvido" ? "#16a34a22" : "#f59e0b22",
  color:      status === "resolvido" ? DS.green    : DS.yellow,
  border:     `1px solid ${status === "resolvido" ? "#16a34a55" : "#f59e0b55"}`,
});

const AdminSupport: React.FC = () => {
  const [tickets, setTickets]               = useState<Ticket[]>([]);
  const [showModal, setShowModal]           = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [resposta, setResposta]             = useState("");
  const [respondidoPor, setRespondidoPor]   = useState("Admin");
  const [toastMsg, setToastMsg]             = useState("");
  const [toastColor, setToastColor]         = useState<"success"|"danger"|"warning">("success");
  const [loading, setLoading]               = useState(false);
  const [actionLoading, setActionLoading]   = useState(false);

  const router = useIonRouter();
  const { isAuthenticated, authLoading, user } = useAuth();

  useEffect(() => {
    // Aguarda enquanto o auth ainda está a validar (evita redirect prematuro em refresh)
    if (authLoading) return;

    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (user?.role !== "admin") {
      router.push("/home");
      return;
    }
    fetchTickets();
  }, [authLoading, isAuthenticated, user]);

  const fetchTickets = async () => {
    setLoading(true);
    const response = await apiClient.get<Ticket[]>("support/tickets");
    if (response.data) {
      setTickets(response.data);
    } else {
      mostrarToast(response.error || "Erro ao carregar tickets.", "danger");
    }
    setLoading(false);
  };

  const mostrarToast = (msg: string, tipo: "success" | "danger" | "warning") => {
    setToastMsg(msg);
    setToastColor(tipo);
  };

  const handleUpdateStatus = async (ticketId: string, newStatus: string) => {
    setActionLoading(true);
    const response = await apiClient.put<Ticket>(`support/tickets/${ticketId}`, { status: newStatus });
    if (response.data) {
      setTickets((prev) =>
        prev.map((t) => t._id === ticketId ? { ...t, status: response.data!.status } : t)
      );
      mostrarToast("Estado atualizado com sucesso!", "success");
    } else {
      mostrarToast("Erro ao atualizar estado.", "danger");
    }
    setActionLoading(false);
  };

  const handleRespondTicket = async () => {
    if (!selectedTicket || !resposta.trim() || !respondidoPor.trim()) {
      mostrarToast("Preenche todos os campos.", "warning");
      return;
    }
    setActionLoading(true);
    const response = await apiClient.post<{ ticket: Ticket }>(
      `support/tickets/responder/${selectedTicket._id}`,
      { resposta, respondidoPor }
    );
    if (response.data) {
      const updated = response.data.ticket;
      setTickets((prev) =>
        prev.map((t) =>
          t._id === selectedTicket._id
            ? { ...t, resposta: updated.resposta, status: "resolvido" }
            : t
        )
      );
      mostrarToast("Resposta enviada com sucesso!", "success");
      setShowModal(false);
      setResposta("");
    } else {
      mostrarToast(response.error || "Erro ao enviar resposta.", "danger");
    }
    setActionLoading(false);
  };

  const pendentes  = tickets.filter((t) => t.status !== "resolvido");
  const resolvidos = tickets.filter((t) => t.status === "resolvido");

  const TicketCard: React.FC<{ ticket: Ticket; index: number }> = ({ ticket, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      style={{
        background: DS.surface,
        border: `1px solid ${DS.border}`,
        borderRadius: 14,
        padding: "16px",
        marginBottom: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: DS.blue + "22", display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: 16, flexShrink: 0,
          }}>👤</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: DS.text }}>{ticket.nome}</div>
            {ticket.dataCriacao && (
              <div style={{ fontSize: 11, color: DS.text3 }}>
                {new Date(ticket.dataCriacao).toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "numeric" })}
              </div>
            )}
          </div>
        </div>
        <span style={badgeStyle(ticket.status)}>
          {ticket.status === "resolvido" ? "✅ Resolvido" : "⏳ Pendente"}
        </span>
      </div>

      <p style={{ margin: "0 0 12px", fontSize: 13, color: DS.text2, lineHeight: 1.5, wordBreak: "break-word" }}>
        {ticket.mensagem}
      </p>

      {ticket.resposta?.texto && (
        <div style={{
          background: DS.surface2, borderRadius: 10, padding: "10px 12px",
          marginBottom: 12, borderLeft: `3px solid ${DS.green}`,
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: DS.green, marginBottom: 4 }}>
            RESPOSTA — {ticket.resposta.respondidoPor}
          </div>
          <p style={{ margin: 0, fontSize: 12, color: DS.text2 }}>{ticket.resposta.texto}</p>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {ticket.status !== "resolvido" && (
          <button
            onClick={() => { setSelectedTicket(ticket); setShowModal(true); }}
            disabled={actionLoading}
            style={{
              padding: "8px 14px", borderRadius: 8, border: `1px solid ${DS.blue}`,
              background: DS.blue + "18", color: DS.blue, fontSize: 12, fontWeight: 600,
              cursor: "pointer",
            }}
          >
            💬 Responder
          </button>
        )}
        <button
          onClick={() => handleUpdateStatus(ticket._id!, ticket.status === "resolvido" ? "pendente" : "resolvido")}
          disabled={actionLoading}
          style={{
            padding: "8px 14px", borderRadius: 8,
            border: `1px solid ${ticket.status === "resolvido" ? DS.yellow : DS.green}`,
            background: ticket.status === "resolvido" ? DS.yellow + "18" : DS.green + "18",
            color: ticket.status === "resolvido" ? DS.yellow : DS.green,
            fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}
        >
          {ticket.status === "resolvido" ? "↩ Reabrir" : "✔ Marcar resolvido"}
        </button>
      </div>
    </motion.div>
  );

  return (
    <IonPage style={{ "--background": DS.bg } as any}>
      <Toolbar title="Suporte Admin" showBackButton />
      <IonContent style={{ "--background": DS.bg, "--color": DS.text } as any}>
        <div style={{ maxWidth: 600, margin: "0 auto", padding: "20px 16px 40px" }}>

          {/* Header com stats */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            style={{ display: "flex", gap: 12, marginBottom: 24 }}
          >
            {[
              { label: "Total",     value: tickets.length,    color: DS.blue,   icon: "🎫" },
              { label: "Pendentes", value: pendentes.length,  color: DS.yellow, icon: "⏳" },
              { label: "Resolvidos",value: resolvidos.length, color: DS.green,  icon: "✅" },
            ].map((s) => (
              <div key={s.label} style={{
                flex: 1, background: DS.surface, border: `1px solid ${DS.border}`,
                borderRadius: 14, padding: "14px 10px", textAlign: "center",
              }}>
                <div style={{ fontSize: 22 }}>{s.icon}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 11, color: DS.text3, marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </motion.div>

          {loading || authLoading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: 48 }}>
              <IonSpinner style={{ "--color": DS.blue } as any} />
            </div>
          ) : tickets.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ textAlign: "center", padding: "48px 20px", color: DS.text3 }}
            >
              <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
              <p style={{ margin: 0, fontSize: 15 }}>Nenhum ticket de suporte ainda.</p>
            </motion.div>
          ) : (
            <>
              {/* Tickets Pendentes */}
              {pendentes.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: DS.yellow, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    ⏳ Pendentes ({pendentes.length})
                  </h3>
                  {pendentes.map((t, i) => <TicketCard key={t._id} ticket={t} index={i} />)}
                </div>
              )}
              {/* Tickets Resolvidos */}
              {resolvidos.length > 0 && (
                <div>
                  <h3 style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: DS.green, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    ✅ Resolvidos ({resolvidos.length})
                  </h3>
                  {resolvidos.map((t, i) => <TicketCard key={t._id} ticket={t} index={i} />)}
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal de Resposta */}
        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
          <IonPage style={{ "--background": DS.bg } as any}>
            <Toolbar title="Responder Ticket" showBackButton />
            <IonContent style={{ "--background": DS.bg } as any}>
              <div style={{ padding: "20px 16px" }}>
                {selectedTicket && (
                  <>
                    <div style={{
                      background: DS.surface, border: `1px solid ${DS.border}`,
                      borderRadius: 12, padding: 16, marginBottom: 20,
                    }}>
                      <div style={{ fontWeight: 700, color: DS.text, marginBottom: 6 }}>
                        📩 Mensagem de {selectedTicket.nome}
                      </div>
                      <p style={{ margin: 0, fontSize: 13, color: DS.text2, lineHeight: 1.6 }}>
                        {selectedTicket.mensagem}
                      </p>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: DS.text2, marginBottom: 6, textTransform: "uppercase" }}>
                        Respondido por
                      </label>
                      <input
                        value={respondidoPor}
                        onChange={(e) => setRespondidoPor(e.target.value)}
                        style={{
                          width: "100%", background: DS.surface2, border: `1.5px solid ${DS.border}`,
                          borderRadius: 10, padding: "10px 14px", fontSize: 14, color: DS.text,
                          outline: "none", boxSizing: "border-box",
                        }}
                      />
                    </div>

                    <div style={{ marginBottom: 20 }}>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: DS.text2, marginBottom: 6, textTransform: "uppercase" }}>
                        Resposta
                      </label>
                      <textarea
                        value={resposta}
                        onChange={(e) => setResposta(e.target.value)}
                        rows={5}
                        placeholder="Escreve a tua resposta..."
                        style={{
                          width: "100%", background: DS.surface2, border: `1.5px solid ${DS.border}`,
                          borderRadius: 10, padding: "10px 14px", fontSize: 14, color: DS.text,
                          outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit",
                        }}
                      />
                    </div>

                    <button
                      onClick={handleRespondTicket}
                      disabled={actionLoading}
                      style={{
                        width: "100%", padding: 14, background: DS.blue, color: "#fff",
                        border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700,
                        cursor: actionLoading ? "not-allowed" : "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                      }}
                    >
                      {actionLoading
                        ? <IonSpinner name="crescent" style={{ "--color": "#fff", width: 18, height: 18 } as any} />
                        : <><span>📤</span><span>Enviar Resposta</span></>
                      }
                    </button>
                  </>
                )}
              </div>
            </IonContent>
          </IonPage>
        </IonModal>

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

export default AdminSupport;

