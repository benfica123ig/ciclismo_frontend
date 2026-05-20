// Página de Chat em tempo real (Tab4).
// Permite criar e participar em salas de conversa via Socket.IO.
import React, { useState, useEffect, useRef } from "react";
import {
  IonContent,
  IonPage,
  IonInput,
  IonIcon,
  IonModal,
  IonToast,
  IonRippleEffect,
} from "@ionic/react";
import {
  sendOutline,
  addOutline,
  closeOutline,
  chatbubblesOutline,
  chevronForwardOutline,
  chevronBackOutline,
  ellipseSharp,
  lockClosedOutline,
} from "ionicons/icons";
import { io, Socket } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import Toolbar from "../components/Toolbar";

const DS = {
  bg: "var(--v-bg)",
  surface: "var(--v-surface)",
  surface2: "var(--v-surface-2)",
  surface3: "var(--v-surface-3)",
  border: "var(--v-border)",
  border2: "var(--v-border-2)",
  blue: "#3B82F6",
  green: "#22C55E",
  text: "var(--v-text)",
  text2: "var(--v-text-2)",
  text3: "var(--v-text-3)",
};

interface User {
  _id: string;
  nome: string;
  email: string;
  profileImage?: string;
}

interface Conversation {
  _id: string;
  participants: User[];
  createdAt?: string;
}

interface Message {
  _id: string;
  conversationId: string;
  sender: User;
  content: string;
  timestamp: string;
}

const Avatar: React.FC<{ name: string; size?: number; color?: string }> = ({ name, size = 42, color = DS.blue }) => {
  const initial = name ? name.charAt(0).toUpperCase() : "?";
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `${color}18`, border: `1.5px solid ${color}35`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.4, fontWeight: 700, color, flexShrink: 0,
    }}>
      {initial}
    </div>
  );
};

const Tab4: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState<string>("");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [toastMessage, setToastMessage] = useState<string>("");
  const isMounted = useRef(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => { isMounted.current = false; };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!user || !isAuthenticated) return;
    const token = localStorage.getItem("token");
    const newSocket = io("http://localhost:8000", { auth: { token } });
    setSocket(newSocket);
    newSocket.on("connect_error", (err) => {
      if (isMounted.current) setToastMessage("Erro de ligacao: " + err.message);
    });
    return () => { newSocket.disconnect(); };
  }, [user, isAuthenticated]);

  useEffect(() => {
    if (!user || !isAuthenticated) { setConversations([]); setMessages([]); setSelectedConversation(null); return; }
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch("http://localhost:8000/api/chat/users", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d: any) => { if (isMounted.current) setUsers(Array.isArray(d) ? d : d.users ?? []); })
      .catch(() => {});

    fetch("http://localhost:8000/api/chat/conversations", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d: any) => { if (isMounted.current) setConversations(Array.isArray(d) ? d : d.conversations ?? []); })
      .catch(() => {});
  }, [user, isAuthenticated]);

  useEffect(() => {
    if (!socket || !selectedConversation) return;
    socket.emit("joinConversation", selectedConversation._id);
    fetch(`http://localhost:8000/api/chat/messages/${selectedConversation._id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    }).then((r) => r.json()).then((d: any) => { if (isMounted.current) setMessages(Array.isArray(d) ? d : d.messages ?? []); }).catch(() => {});

    socket.on("newMessage", (msg: Message) => { if (isMounted.current) setMessages((p) => [...p, msg]); });
    return () => { socket.off("newMessage"); };
  }, [socket, selectedConversation]);

  // Ouvir mensagens de conversas que ainda não estão abertas (notificação para o destinatário)
  useEffect(() => {
    if (!socket || !user) return;

    const handleConversationMessage = (msg: Message) => {
      if (!isMounted.current) return;
      // Se a conversa já existe na lista, não precisamos de fazer nada
      // Se não existe, recarregar a lista de conversas para ela aparecer
      setConversations((prev) => {
        const exists = prev.some((c) => c._id === msg.conversationId);
        if (exists) return prev;
        // Buscar conversas atualizadas do servidor
        const token = localStorage.getItem("token");
        if (token) {
          fetch("http://localhost:8000/api/chat/conversations", { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => r.json())
            .then((d: any) => { if (isMounted.current) setConversations(Array.isArray(d) ? d : d.conversations ?? []); })
            .catch(() => {});
        }
        return prev;
      });
    };

    socket.on("conversationMessage", handleConversationMessage);
    return () => { socket.off("conversationMessage", handleConversationMessage); };
  }, [socket, user]);

  const startConversation = async (recipientId: string) => {
    if (!user || !isAuthenticated) return;
    const existing = conversations.find((c) => c.participants.some((p) => p._id === recipientId));
    if (existing) { setSelectedConversation(existing); setIsModalOpen(false); setSelectedUser(null); return; }
    try {
      const r = await fetch("http://localhost:8000/api/chat/start", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
        body: JSON.stringify({ recipientId }),
      });
      const d = await r.json();
      if (r.ok) {
        const nc: Conversation = { _id: d.conversationId, participants: [{ _id: user.user_id, nome: user.nome, email: user.email }, { _id: recipientId, nome: users.find((u) => u._id === recipientId)?.nome || "", email: "" }] };
        if (isMounted.current) { setConversations((p) => [...p, nc]); setSelectedConversation(nc); setIsModalOpen(false); setSelectedUser(null); }
      } else { if (isMounted.current) setToastMessage(d.message || "Erro"); }
    } catch (e: any) { if (isMounted.current) setToastMessage("Erro: " + e.message); }
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation || !socket) return;
    socket.emit("sendMessage", { conversationId: selectedConversation._id, content: newMessage });
    setNewMessage("");
  };

  /* Not authenticated */
  if (!isAuthenticated || !user) {
    return (
      <IonPage style={{ "--background": DS.bg } as any}>
        <Toolbar title="Chat" />
        <IonContent style={{ "--background": DS.bg } as any}>
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", padding: "80px 32px", textAlign: "center",
          }}>
            <div style={{
              width: 80, height: 80, borderRadius: "50%",
              background: `${DS.blue}15`, border: `1.5px solid ${DS.blue}30`,
              display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: 24,
            }}>
              <IonIcon icon={lockClosedOutline} style={{ fontSize: 34, color: DS.blue }} />
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: DS.text, margin: "0 0 10px" }}>
              Acesso restrito
            </h2>
            <p style={{ fontSize: 14, color: DS.text3, margin: 0, lineHeight: 1.6, maxWidth: 260 }}>
              Faz login para acederes ao chat e trocares mensagens com outros utilizadores.
            </p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage style={{ "--background": DS.bg } as any}>
      <Toolbar title="Chat" />
      <IonContent style={{ "--background": DS.bg, "--color": DS.text, "--padding-start": "0", "--padding-end": "0", "--padding-bottom": "80px" } as any}>

        {selectedConversation ? (
          /* Chat view */
          <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 56px - 64px)", background: DS.bg }}>

            {/* Chat header */}
            <div style={{
              padding: "10px 12px", borderBottom: `1px solid ${DS.border}`,
              display: "flex", alignItems: "center", gap: 10,
              background: DS.surface,
            }}>
              <button
                className="ion-activatable"
                onClick={() => setSelectedConversation(null)}
                style={{
                  position: "relative", overflow: "hidden",
                  background: "none", border: "none", color: DS.text2,
                  cursor: "pointer", padding: 6, borderRadius: "50%",
                }}
              >
                <IonRippleEffect />
                <IonIcon icon={chevronBackOutline} style={{ fontSize: 22, display: "block" }} />
              </button>

              <Avatar
                name={selectedConversation.participants.find((p) => p._id !== user.user_id)?.nome || "?"}
                size={38}
              />

              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 15, fontWeight: 700, color: DS.text, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {selectedConversation.participants.find((p) => p._id !== user.user_id)?.nome || "Utilizador"}
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 1 }}>
                  <IonIcon icon={ellipseSharp} style={{ fontSize: 8, color: DS.green }} />
                  <span style={{ fontSize: 11, color: DS.green }}>Online</span>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: 6 }}>
              {messages.length === 0 && (
                <div style={{ textAlign: "center", margin: "auto", padding: "40px 0" }}>
                  <IonIcon icon={chatbubblesOutline} style={{ fontSize: 40, color: DS.text3, display: "block", margin: "0 auto 10px" }} />
                  <p style={{ fontSize: 13, color: DS.text3 }}>Inicia a conversa!</p>
                </div>
              )}
              {messages.map((msg) => {
                const isMine = msg.sender._id === user.user_id;
                return (
                  <div key={msg._id} style={{ display: "flex", justifyContent: isMine ? "flex-end" : "flex-start" }}>
                    <div style={{
                      maxWidth: "72%",
                      background: isMine ? DS.blue : DS.surface2,
                      color: isMine ? "#fff" : DS.text,
                      borderRadius: isMine ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                      padding: "10px 14px",
                      fontSize: 14,
                      lineHeight: 1.45,
                    }}>
                      <p style={{ margin: 0 }}>{msg.content}</p>
                      <p style={{ margin: "4px 0 0", fontSize: 10, color: isMine ? "rgba(255,255,255,0.55)" : DS.text3, textAlign: "right" }}>
                        {new Date(msg.timestamp).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div style={{ padding: "10px 12px", borderTop: `1px solid ${DS.border}`, background: DS.surface, display: "flex", gap: 8, alignItems: "center" }}>
              <IonInput
                value={newMessage}
                placeholder="Mensagem..."
                onIonChange={(e) => setNewMessage(e.detail.value!)}
                onKeyDown={(e: any) => { if (e.key === "Enter") handleSendMessage(); }}
                style={{
                  "--background": DS.surface2, "--color": DS.text,
                  "--placeholder-color": DS.text3, "--border-radius": "22px",
                  "--padding-start": "16px", "--padding-end": "16px",
                  flex: 1, height: "44px",
                } as any}
              />
              <button
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                style={{
                  width: 44, height: 44, borderRadius: "50%",
                  background: newMessage.trim() ? DS.blue : DS.surface2,
                  border: "none", cursor: newMessage.trim() ? "pointer" : "default",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0, transition: "background 0.15s",
                }}
              >
                <IonIcon icon={sendOutline} style={{ color: newMessage.trim() ? "#fff" : DS.text3, fontSize: 18 }} />
              </button>
            </div>
          </div>

        ) : (
          /* Conversations list */
          <div style={{ padding: "24px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", color: DS.blue, margin: "0 0 4px" }}>
                  Mensagens
                </p>
                <h1 style={{ fontSize: 28, fontWeight: 900, color: DS.text, margin: 0 }}>Chat</h1>
              </div>
              <button
                className="ion-activatable"
                onClick={() => setIsModalOpen(true)}
                style={{
                  position: "relative", overflow: "hidden",
                  width: 42, height: 42, borderRadius: "50%",
                  background: DS.blue, border: "none",
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                <IonRippleEffect />
                <IonIcon icon={addOutline} style={{ color: "#fff", fontSize: 22 }} />
              </button>
            </div>

            {/* ── Todos os utilizadores ── */}
            {users.length > 0 && (
              <div style={{ marginBottom: 28 }}>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: DS.text3, margin: "0 0 12px" }}>
                  Utilizadores
                </p>
                <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 4 }}>
                  {users.map((u) => (
                    <div
                      key={u._id}
                      className="ion-activatable"
                      onClick={() => startConversation(u._id)}
                      style={{
                        position: "relative", overflow: "hidden",
                        display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                        cursor: "pointer", flexShrink: 0, minWidth: 64,
                      }}
                    >
                      <IonRippleEffect />
                      <div style={{
                        width: 52, height: 52, borderRadius: "50%",
                        background: `${DS.blue}18`, border: `2px solid ${DS.blue}30`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 20, fontWeight: 700, color: DS.blue,
                      }}>
                        {u.nome.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 600, color: DS.text2, textAlign: "center", maxWidth: 64, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {u.nome.split(" ")[0]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Conversas ── */}
            {conversations.length > 0 && (
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: DS.text3, margin: "0 0 12px" }}>
                Conversas recentes
              </p>
            )}

            {conversations.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <div style={{
                  width: 72, height: 72, borderRadius: "50%",
                  background: `${DS.blue}12`, border: `1.5px solid ${DS.blue}25`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 20px",
                }}>
                  <IonIcon icon={chatbubblesOutline} style={{ fontSize: 32, color: DS.blue }} />
                </div>
                <p style={{ fontSize: 16, fontWeight: 700, color: DS.text, margin: "0 0 6px" }}>
                  Nenhuma conversa
                </p>
                <p style={{ fontSize: 13, color: DS.text3, margin: 0 }}>
                  Toca num utilizador acima para iniciar conversa
                </p>
              </div>
            ) : (
              <div style={{
                background: DS.surface,
                border: `1px solid ${DS.border}`,
                borderRadius: 18,
                overflow: "hidden",
              }}>
                {conversations.map((conv, idx) => {
                  const other = conv.participants.find((p) => p._id !== user.user_id);
                  return (
                    <div
                      key={conv._id}
                      className="ion-activatable"
                      onClick={() => setSelectedConversation(conv)}
                      style={{
                        position: "relative", overflow: "hidden",
                        display: "flex", alignItems: "center", gap: 14,
                        padding: "14px 16px", cursor: "pointer",
                        borderBottom: idx < conversations.length - 1 ? `1px solid ${DS.border}` : "none",
                      }}
                    >
                      <IonRippleEffect />
                      <Avatar name={other?.nome || "?"} size={44} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 15, fontWeight: 700, color: DS.text, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {other?.nome || "Utilizador"}
                        </p>
                        <p style={{ fontSize: 12, color: DS.text3, margin: "2px 0 0" }}>
                          Toca para ver a conversa
                        </p>
                      </div>
                      <IonIcon icon={chevronForwardOutline} style={{ fontSize: 16, color: DS.text3, flexShrink: 0 }} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* New conversation modal */}
        <IonModal isOpen={isModalOpen} onDidDismiss={() => { setIsModalOpen(false); setSelectedUser(null); }}>
          <div style={{ background: DS.bg, minHeight: "100%", padding: "24px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, fontWeight: 900, color: DS.text, margin: 0 }}>Nova Conversa</h2>
              <button
                className="ion-activatable"
                onClick={() => setIsModalOpen(false)}
                style={{
                  position: "relative", overflow: "hidden",
                  background: DS.surface2, border: "none",
                  width: 36, height: 36, borderRadius: "50%",
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                <IonRippleEffect />
                <IonIcon icon={closeOutline} style={{ fontSize: 20, color: DS.text2 }} />
              </button>
            </div>

            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: DS.text3, margin: "0 0 12px" }}>
              Selecionar utilizador
            </p>

            {users.length === 0 ? (
              <p style={{ fontSize: 14, color: DS.text3, textAlign: "center", padding: "40px 0" }}>
                Nenhum utilizador disponivel
              </p>
            ) : (
              <div style={{
                background: DS.surface,
                border: `1px solid ${DS.border}`,
                borderRadius: 18,
                overflow: "hidden",
                marginBottom: 24,
              }}>
                {users.map((u, idx) => {
                  const selected = selectedUser?._id === u._id;
                  return (
                    <div
                      key={u._id}
                      className="ion-activatable"
                      onClick={() => setSelectedUser(u)}
                      style={{
                        position: "relative", overflow: "hidden",
                        display: "flex", alignItems: "center", gap: 12,
                        padding: "14px 16px", cursor: "pointer",
                        background: selected ? `${DS.blue}10` : "transparent",
                        borderBottom: idx < users.length - 1 ? `1px solid ${DS.border}` : "none",
                        transition: "background 0.15s",
                      }}
                    >
                      <IonRippleEffect />
                      <Avatar name={u.nome} size={38} color={selected ? DS.blue : DS.text3} />
                      <span style={{ fontSize: 15, fontWeight: 600, color: DS.text, flex: 1 }}>{u.nome}</span>
                      {selected && (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={DS.blue} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <button
              onClick={() => { if (selectedUser) startConversation(selectedUser._id); else setToastMessage("Seleciona um utilizador"); }}
              disabled={!selectedUser}
              style={{
                width: "100%", padding: "16px",
                background: selectedUser ? DS.blue : DS.surface2,
                border: "none", borderRadius: 14,
                color: selectedUser ? "#fff" : DS.text3,
                fontSize: 15, fontWeight: 700,
                cursor: selectedUser ? "pointer" : "default",
                transition: "background 0.2s, color 0.2s",
              }}
            >
              Iniciar conversa
            </button>
          </div>
        </IonModal>

        <IonToast isOpen={!!toastMessage} message={toastMessage} duration={3000} onDidDismiss={() => setToastMessage("")} />
      </IonContent>
    </IonPage>
  );
};

export default Tab4;