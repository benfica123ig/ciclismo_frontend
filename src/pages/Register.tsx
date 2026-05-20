// Página de Registo de utilizadores.
// Permite criar uma conta normal ou de administrador (com código especial).
import React, { useState, useRef } from "react";
import {
  IonPage,
  IonContent,
  IonButton,
  IonToast,
  IonIcon,
  IonSpinner,
} from "@ionic/react";
import {
  personOutline,
  calendarOutline,
  mailOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  keyOutline,
  shieldCheckmarkOutline,
} from "ionicons/icons";
import { useHistory } from "react-router-dom";
import "./Register.css";

const Register: React.FC = () => {
  // Referências para os campos do formulário
  const nomeRef = useRef<HTMLInputElement>(null);
  const idadeRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "", color: "danger" });
  const history = useHistory();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    const nome = nomeRef.current?.value.trim() ?? "";
    const idadeRaw = idadeRef.current?.value ?? "";
    const email = emailRef.current?.value.trim() ?? "";
    const password = passwordRef.current?.value ?? "";
    const idadeNum = parseInt(idadeRaw, 10);

    if (!nome || !email || !password) {
      setToast({ open: true, message: "Preenche todos os campos obrigatÃ³rios.", color: "danger" });
      return;
    }
    if (isNaN(idadeNum) || idadeNum < 1 || idadeNum > 120) {
      setToast({ open: true, message: "Introduz uma idade vÃ¡lida (1-120).", color: "danger" });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nome, email, password, idade: idadeNum }),
      });
      if (response.ok) {
        setToast({ open: true, message: "Conta criada com sucesso!", color: "success" });
        setTimeout(() => history.replace("/login"), 1500);
      } else {
        const error = await response.json().catch(() => ({ message: "Erro ao registar" }));
        setToast({ open: true, message: error.message || error.error || "Erro ao registar", color: "danger" });
      }
    } catch {
      setToast({ open: true, message: "Erro ao conectar ao servidor", color: "danger" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen style={{ "--background": "#000000" }}>
        <div className="reg-bg">
          <div className="reg-card">
            <div className="reg-accent-bar" />

            <h1 className="reg-title">Criar conta</h1>
            <p className="reg-subtitle">Preenche os dados para te registares</p>

            <form className="reg-form" onSubmit={handleRegister}>
              {/* Nome */}
              <div className="reg-input-group">
                <IonIcon icon={personOutline} className="reg-icon" />
                <input
                  ref={nomeRef}
                  type="text"
                  placeholder="Nome completo"
                  className="native-input"
                  autoComplete="name"
                />
              </div>

              {/* Idade */}
              <div className="reg-input-group">
                <IonIcon icon={calendarOutline} className="reg-icon" />
                <input
                  ref={idadeRef}
                  type="number"
                  placeholder="Idade"
                  min="1"
                  max="120"
                  className="native-input"
                />
              </div>

              {/* Email */}
              <div className="reg-input-group">
                <IonIcon icon={mailOutline} className="reg-icon" />
                <input
                  ref={emailRef}
                  type="email"
                  placeholder="Email"
                  className="native-input"
                  autoComplete="email"
                />
              </div>

              {/* Password */}
              <div className="reg-input-group">
                <IonIcon icon={lockClosedOutline} className="reg-icon" />
                <input
                  ref={passwordRef}
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="native-input"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="reg-eye"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                >
                  <IonIcon icon={showPassword ? eyeOffOutline : eyeOutline} />
                </button>
              </div>


              <IonButton
                expand="block"
                type="submit"
                className="reg-btn"
                disabled={loading}
              >
                {loading ? <IonSpinner name="crescent" /> : "Criar conta"}
              </IonButton>
            </form>

            <div className="reg-divider">
              <span>Já tens conta?</span>
            </div>
            <button className="reg-login-btn" type="button" onClick={() => history.push("/login")}>
              Iniciar sessão
            </button>
          </div>
        </div>

        <IonToast
          isOpen={toast.open}
          onDidDismiss={() => setToast((t) => ({ ...t, open: false }))}
          message={toast.message}
          duration={3000}
          color={toast.color as any}
          position="top"
        />
      </IonContent>
    </IonPage>
  );
};

export default Register;
