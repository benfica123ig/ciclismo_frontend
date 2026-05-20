// Página Tab1 — página de boas-vindas/apresentação da app (não utilizada diretamente, ver Home.tsx).
import React from "react";
import { IonContent, IonPage, IonIcon } from "@ionic/react";
import { bicycleOutline, peopleOutline, mapOutline, calendarOutline } from "ionicons/icons";
import Toolbar from "../components/Toolbar";
import "./Tab1.css";

const gradientBg = {
  background: "linear-gradient(135deg, #232526 0%, #414345 100%)",
  minHeight: "100vh",
};

const cardStyle = {
  background: "rgba(255,255,255,0.07)",
  borderRadius: "18px",
  boxShadow: "0 4px 24px 0 rgba(0,0,0,0.12)",
  padding: "2rem 1.5rem",
  margin: "1rem 0",
  color: "#fff",
  border: "1px solid rgba(255,255,255,0.08)",
  textAlign: "center" as const,
};

const buttonStyle = {
  background: "linear-gradient(90deg, #FFD700 0%, #FFB300 100%)",
  color: "#232526",
  border: "none",
  borderRadius: "30px",
  padding: "0.8rem 2.2rem",
  fontWeight: 700,
  fontSize: "1.1rem",
  boxShadow: "0 2px 12px 0 rgba(255,215,0,0.18)",
  transition: "transform 0.2s",
  marginTop: "1.2rem",
  display: "inline-block",
};

const iconStyle = {
  fontSize: "2.7rem",
  color: "#FFD700",
  marginBottom: "0.5rem",
};

const Tab1: React.FC = () => {
  return (
    <IonPage>
      <Toolbar title="Ciclismo da Ilha Terceira" />
      <IonContent style={gradientBg}>
        {/* Hero Section */}
        <section style={{ textAlign: "center", padding: "3.5rem 1.5rem 2.5rem 1.5rem" }}>
          <IonIcon icon={bicycleOutline} style={{ fontSize: "3.5rem", color: "#FFD700", verticalAlign: "middle", marginBottom: "1rem" }} />
          <h1 style={{ color: "#fff", fontWeight: 800, fontSize: "2.5rem", margin: "0.5rem 0 1rem 0", letterSpacing: "-1px" }}>
            Ciclismo da ilha terceira
          </h1>
          <p style={{ color: "#e0e0e0", fontSize: "1.2rem", marginBottom: "1.5rem" }}>
            Bem-vindo ao futuro do ciclismo na Ilha Terceira.<br />
            Trilhos inteligentes, comunidade conectada e experiências únicas aguardam por si.
          </p>
          <a
            href="https://www.cm-angra.pt/pt/ciclismo"
            style={buttonStyle}
            target="_blank"
            rel="noopener noreferrer"
            onMouseOver={e => (e.currentTarget.style.transform = "scale(1.07)")}
            onMouseOut={e => (e.currentTarget.style.transform = "scale(1)")}
          >
            Saiba mais
          </a>
        </section>

        {/* Cards Futuristas */}
        <section style={{ display: "flex", flexDirection: "column", gap: "1.5rem", alignItems: "center", margin: "2.5rem 0" }}>
          <div style={{ ...cardStyle, maxWidth: 420, width: "100%", textAlign: "center" }}>
            <IonIcon icon={peopleOutline} style={iconStyle} />
            <h3 style={{ fontWeight: 700, fontSize: "1.3rem", margin: "0.7rem 0 0.3rem 0" }}>Comunidade Global</h3>
            <p style={{ color: "#e0e0e0" }}>Participe em grupos, eventos e desafios com ciclistas de todo o mundo, tudo na palma da sua mão.</p>
          </div>
          <div style={{ ...cardStyle, maxWidth: 420, width: "100%", textAlign: "center" }}>
            <IonIcon icon={mapOutline} style={iconStyle} />
            <h3 style={{ fontWeight: 700, fontSize: "1.3rem", margin: "0.7rem 0 0.3rem 0" }}>Trilhos Inteligentes</h3>
            <p style={{ color: "#e0e0e0" }}>Descubra trilhos interativos, mapas 3D e navegação em tempo real para explorar a ilha como nunca antes.</p>
          </div>
          <div style={{ ...cardStyle, maxWidth: 420, width: "100%", textAlign: "center" }}>
            <IonIcon icon={calendarOutline} style={iconStyle} />
            <h3 style={{ fontWeight: 700, fontSize: "1.3rem", margin: "0.7rem 0 0.3rem 0" }}>Eventos & Provas</h3>
            <p style={{ color: "#e0e0e0" }}>Receba notificações de eventos, inscreva-se em provas e acompanhe resultados ao vivo.</p>
          </div>
        </section>

        {/* Destaques */}
        <section style={{ margin: "2.5rem 0 2rem 0", textAlign: "center" }}>
          <h2 style={{ color: "#FFD700", fontWeight: 800, fontSize: "1.7rem", marginBottom: "1.5rem" }}>Parceiros & Clubes</h2>
          <div style={{ ...cardStyle, background: "rgba(255,255,255,0.10)", display: "inline-block", margin: "0.5rem" }}>
            <h3 style={{ color: "#fff", fontWeight: 700 }}>Clube de Ciclismo Terceirense</h3>
            <p style={{ color: "#e0e0e0" }}>Eventos, treinos e passeios para todos os níveis.</p>
            <a href="https://www.facebook.com/ciclismoterceira/" target="_blank" rel="noopener noreferrer" style={{ color: "#FFD700", fontWeight: 600, textDecoration: "underline" }}>Facebook</a>
          </div>
          <div style={{ ...cardStyle, background: "rgba(255,255,255,0.10)", display: "inline-block", margin: "0.5rem" }}>
            <h3 style={{ color: "#fff", fontWeight: 700 }}>Azores MTB Adventures</h3>
            <p style={{ color: "#e0e0e0" }}>Experiências guiadas de BTT e aluguer de bicicletas.</p>
            <a href="https://azoresmtbadventures.com/" target="_blank" rel="noopener noreferrer" style={{ color: "#FFD700", fontWeight: 600, textDecoration: "underline" }}>Website</a>
          </div>
        </section>

        {/* Preview Mobile Futurista */}
        <section style={{ margin: "2.5rem 0 2rem 0", textAlign: "center" }}>
          <h2 style={{ color: "#FFD700", fontWeight: 800, fontSize: "1.5rem", marginBottom: "1.2rem" }}>Explore no seu Telemóvel</h2>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.2rem" }}>
            <div style={{ color: "#e0e0e0", fontSize: "1.1rem", maxWidth: 420, marginBottom: "0.5rem" }}>
              Acompanhe eventos, mapas de trilhos e novidades do ciclismo terceirense diretamente no seu dispositivo móvel!
            </div>
            <img
              style={{ borderRadius: "1.5rem", boxShadow: "0 4px 24px 0 rgba(0,0,0,0.18)", width: "90%", maxWidth: 350 }}
              src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"
              alt="Ciclismo Futurista"
            />
          </div>
        </section>
      </IonContent>
    </IonPage>
  );
};

export default Tab1;