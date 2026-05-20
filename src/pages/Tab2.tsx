// Página de Perfil do utilizador (Tab2).
// Permite visualizar e editar os dados da conta (nome, email, idade).
import React, { useState, useEffect } from "react";
import {
  IonContent,
  IonPage,
  IonInput,
  IonToast,
} from "@ionic/react";
import Toolbar from "../components/Toolbar";
import { useAuth } from "../context/AuthContext";

// Tokens de design globais
const DS = {
  bg: "var(--v-bg)",
  surface: "var(--v-surface)",
  surface2: "var(--v-surface-2)",
  border: "var(--v-border)",
  blue: "#3B82F6",
  green: "#22C55E",
  text: "var(--v-text)",
  text2: "var(--v-text-2)",
  text3: "var(--v-text-3)",
};

const fieldStyle: React.CSSProperties = {
  background: DS.surface2,
  border: `1px solid ${DS.border}`,
  borderRadius: 12,
  padding: "12px 14px",
  marginBottom: 12,
};

const labelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: "1.5px",
  textTransform: "uppercase",
  color: DS.text3,
  marginBottom: 6,
  display: "block",
};

const Tab2 = () => {
  const { user, isAuthenticated } = useAuth();
  const [perfilUsuario, setPerfilUsuario] = useState({
    nome: "",
    email: "",
    biografia: "",
    curso: "",
    idade: 0,
    morada: "",
    profileImage: "",
    curriculo: "",
  });
  const [toastMessage, setToastMessage] = useState<string>("");
  const [newProfileImage, setNewProfileImage] = useState<File | null>(null);
  const [newCurriculo, setNewCurriculo] = useState<File | null>(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user?.user_id) return;
    const fetchUserProfile = async () => {
      try {
        const r = await fetch("http://localhost:8000/api/users/me", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const d = await r.json();
        if (r.ok) {
          setPerfilUsuario({
            nome: d.nome || "",
            email: d.email || "",
            biografia: d.biografia || "",
            curso: d.curso || "",
            idade: d.idade || 0,
            morada: d.morada || "",
            profileImage: d.profileImage ? `http://localhost:8000${d.profileImage}` : "",
            curriculo: d.curriculo ? `http://localhost:8000${d.curriculo}` : "",
          });
        }
      } catch (e) { console.error(e); }
    };
    fetchUserProfile();
  }, [isAuthenticated, user]);

  const handleAlterar = (campo: string, valor: string | number) => {
    setPerfilUsuario((prev) => ({ ...prev, [campo]: valor }));
  };

  const alterarFotoPerfil = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    setNewProfileImage(file);
    const reader = new FileReader();
    reader.onloadend = () => { if (reader.result) setPerfilUsuario((p) => ({ ...p, profileImage: reader.result as string })); };
    reader.readAsDataURL(file);
  };

  const alterarCurriculo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    setNewCurriculo(file);
    setPerfilUsuario((p) => ({ ...p, curriculo: file.name }));
  };

  const salvarAlteracoes = async () => {
    if (!isAuthenticated) { setToastMessage("Por favor, faça login."); return; }
    const formData = new FormData();
    formData.append("nome", perfilUsuario.nome);
    formData.append("email", perfilUsuario.email);
    formData.append("biografia", perfilUsuario.biografia);
    formData.append("curso", perfilUsuario.curso);
    formData.append("idade", perfilUsuario.idade.toString());
    formData.append("morada", perfilUsuario.morada);
    if (newProfileImage) formData.append("profileImage", newProfileImage);
    if (newCurriculo) formData.append("curriculo", newCurriculo);
    try {
      const r = await fetch("http://localhost:8000/api/users/me", {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        body: formData,
      });
      const d = await r.json();
      if (r.ok) {
        setToastMessage("Perfil atualizado!");
        setPerfilUsuario((p) => ({
          ...p,
          profileImage: d.user.profileImage ? `http://localhost:8000${d.user.profileImage}` : p.profileImage,
          curriculo: d.user.curriculo ? `http://localhost:8000${d.user.curriculo}` : p.curriculo,
        }));
        setNewProfileImage(null);
        setNewCurriculo(null);
        setEditing(false);
      } else { setToastMessage(d.message || "Erro"); }
    } catch { setToastMessage("Erro ao atualizar"); }
  };

  const initials = perfilUsuario.nome ? perfilUsuario.nome.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "?";

  return (
    <IonPage style={{ "--background": DS.bg } as any}>
      <Toolbar title="Perfil" />
      <IonContent style={{ "--background": DS.bg, "--color": DS.text, "--padding-start": "16px", "--padding-end": "16px", "--padding-bottom": "80px" } as any}>

        {/* Avatar + name */}
        <div style={{ padding: "32px 0 24px", textAlign: "center" }}>
          <div style={{ position: "relative", display: "inline-block", marginBottom: 16 }}>
            {perfilUsuario.profileImage ? (
              <img
                src={perfilUsuario.profileImage}
                alt="Avatar"
                style={{ width: 88, height: 88, borderRadius: "50%", objectFit: "cover", border: `2px solid ${DS.border}` }}
              />
            ) : (
              <div style={{
                width: 88, height: 88, borderRadius: "50%",
                background: `${DS.blue}18`,
                border: `2px solid ${DS.blue}30`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 30, fontWeight: 800, color: DS.blue,
              }}>
                {initials}
              </div>
            )}
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: DS.text, margin: "0 0 4px" }}>{perfilUsuario.nome || "Utilizador"}</h1>
          <p style={{ fontSize: 13, color: DS.text3, margin: 0 }}>{perfilUsuario.email}</p>
        </div>

        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8, marginBottom: 28 }}>
          {[
            { label: "Idade", value: perfilUsuario.idade || "—" },
            { label: "Área", value: perfilUsuario.curso || "—" },
          ].map((s) => (
            <div key={s.label} style={{ background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 12, padding: "12px 8px", textAlign: "center" }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: DS.text, margin: "0 0 2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.value}</p>
              <p style={{ fontSize: 10, color: DS.text3, margin: 0, textTransform: "uppercase", letterSpacing: "1px" }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Bio */}
        {perfilUsuario.biografia && !editing && (
          <div style={{ background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 14, padding: "14px 16px", marginBottom: 20 }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: DS.text3, margin: "0 0 8px" }}>Biografia</p>
            <p style={{ fontSize: 14, color: DS.text2, margin: 0, lineHeight: 1.5 }}>{perfilUsuario.biografia}</p>
          </div>
        )}

        {/* Edit toggle */}
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            style={{ width: "100%", padding: "16px", background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 14, color: DS.text, fontSize: 15, fontWeight: 700, cursor: "pointer", marginBottom: 8 }}
          >
            Editar Perfil
          </button>
        ) : (
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: DS.text3, marginBottom: 16 }}>
              Editar Perfil
            </p>

            {([
              { key: "nome", label: "Nome", type: "text" },
              { key: "email", label: "Email", type: "email" },
              { key: "biografia", label: "Biografia", type: "text" },
              { key: "curso", label: "Área / Curso", type: "text" },
              { key: "idade", label: "Idade", type: "number" },
            ] as { key: keyof typeof perfilUsuario; label: string; type: string }[]).map((f) => (
              <div key={f.key} style={fieldStyle}>
                <span style={labelStyle}>{f.label}</span>
                <IonInput
                  type={f.type as any}
                  value={perfilUsuario[f.key] as any}
                  onIonChange={(e) => handleAlterar(f.key, f.type === "number" ? parseInt(e.detail.value || "0") : e.detail.value!)}
                  style={{ "--background": "transparent", "--color": DS.text, "--placeholder-color": DS.text3, "--padding-start": "0", "--padding-end": "0", fontSize: "14px" } as any}
                />
              </div>
            ))}

            {/* Photo upload */}
            <div style={fieldStyle}>
              <span style={labelStyle}>Foto de Perfil</span>
              <input type="file" accept="image/*" onChange={alterarFotoPerfil}
                style={{ color: DS.text2, fontSize: 13, background: "transparent", border: "none", outline: "none", cursor: "pointer", width: "100%" }} />
            </div>


            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button
                onClick={() => setEditing(false)}
                style={{ flex: 1, padding: "16px", background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 14, color: DS.text2, fontSize: 15, fontWeight: 600, cursor: "pointer" }}
              >
                Cancelar
              </button>
              <button
                onClick={salvarAlteracoes}
                style={{ flex: 2, padding: "16px", background: DS.blue, border: "none", borderRadius: 14, color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
              >
                Guardar
              </button>
            </div>
          </div>
        )}

        <IonToast isOpen={!!toastMessage} message={toastMessage} duration={3000} onDidDismiss={() => setToastMessage("")} />
      </IonContent>
    </IonPage>
  );
};

export default Tab2;
