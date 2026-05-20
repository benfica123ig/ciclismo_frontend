// Página de Login da aplicação.
// Permite ao utilizador autenticar-se com email e password.
// Após login bem-sucedido, guarda o token JWT e redireciona para /home.
import React, { useState, useRef } from "react";
import {
  IonPage,
  IonContent,
  IonButton,
  IonToast,
  IonIcon,
  IonSpinner,
} from "@ionic/react";

import { eyeOutline, eyeOffOutline, mailOutline, lockClosedOutline } from "ionicons/icons";
import { useHistory } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

const Login: React.FC = () => {
  // Referências para os campos do formulário (mais eficiente que useState para inputs)
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false); // alterna visibilidade da password
  const [loading, setLoading] = useState(false);           // estado de carregamento do botão
  const [showToast, setShowToast] = useState(false);       // controla visibilidade da notificação
  const [toastMessage, setToastMessage] = useState("");    // mensagem da notificação
  const history = useHistory();
  const { login } = useAuth(); // função de login do contexto de autenticação

  // Envia as credenciais ao servidor e processa a resposta
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); // impede o recarregamento da página
    const email = emailRef.current?.value.trim() ?? "";
    const password = passwordRef.current?.value ?? "";
    // Validação básica antes de enviar ao servidor
    if (!email || !password) {
      setToastMessage("Preenche o email e a password.");
      setShowToast(true);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        // Guarda o token e dados do utilizador e redireciona
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        login(data.token);
        history.replace("/home");
      } else {
        setToastMessage(data.message || "Credenciais inválidas");
        setShowToast(true);
      }
    } catch {
      setToastMessage("Erro ao conectar ao servidor");
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="login-content">
        <div className="login-bg">
          <div className="login-card">
            <div className="login-accent-bar" />
            <h1 className="login-title">Bem-vindo de volta!</h1>
            <p className="login-subtitle">Entre na sua conta para continuar</p>
            <form className="login-form" onSubmit={handleLogin}>
              <div className="input-group">
                <IonIcon icon={mailOutline} className="input-icon" />
                <input
                  ref={emailRef}
                  type="email"
                  placeholder="Email"
                  className="native-input"
                  autoComplete="email"
                />
              </div>
              <div className="input-group">
                <IonIcon icon={lockClosedOutline} className="input-icon" />
                <input
                  ref={passwordRef}
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="native-input"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="eye-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                >
                  <IonIcon icon={showPassword ? eyeOffOutline : eyeOutline} />
                </button>
              </div>
              <IonButton
                expand="block"
                type="submit"
                className="login-btn"
                disabled={loading}
              >
                {loading ? <IonSpinner name="crescent" /> : "Entrar"}
              </IonButton>
            </form>
            <button
              type="button"
              className="forgot-link"
              onClick={() => history.push("/forgot-password")}
            >
              Esqueceu a password?
            </button>
            <div className="login-divider">
              <span>Novo por aqui?</span>
            </div>
            <button
              type="button"
              className="register-btn"
              onClick={() => history.push("/register")}
            >
              Criar conta
            </button>
          </div>
        </div>
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={3000}
          color="danger"
          position="top"
        />
      </IonContent>
    </IonPage>
  );
};

export default Login;
