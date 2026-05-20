// Página de Exploração / Competições (Tab5).
// Mostra cartões de navegação rápida para as várias secções de competições.
import React, { useState } from "react";
import { IonPage, IonContent, IonIcon, IonRippleEffect } from "@ionic/react";
import {
  calendarOutline,
  mapOutline,
  radioOutline,
  trophyOutline,
  ribbonOutline,
  medalOutline,
  bicycleOutline,
  peopleOutline,
  chevronForwardOutline,
} from "ionicons/icons";
import { useHistory } from "react-router-dom";
import Toolbar from "../components/Toolbar";

const DS = {
  bg: "var(--v-bg)",
  surface: "var(--v-surface)",
  border: "var(--v-border)",
  blue: "#3B82F6",
  orange: "#F97316",
  green: "#22C55E",
  purple: "#8B5CF6",
  pink: "#EC4899",
  yellow: "#EAB308",
  text: "var(--v-text)",
  text2: "var(--v-text-2)",
  text3: "var(--v-text-3)",
};

interface NavCard {
  label: string;
  desc: string;
  icon: string;
  route: string;
  color: string;
}

const Tab5: React.FC = () => {
  const history = useHistory();
  const [pressedRoute, setPressedRoute] = useState<string | null>(null);

  const sections: { title: string; items: NavCard[] }[] = [
    {
      title: "Provas",
      items: [
        { label: "Calendário",      desc: "Todas as provas e datas",        icon: calendarOutline, route: "/provas",                  color: DS.blue },
        { label: "Mapa da Prova",   desc: "Percurso do dia",                icon: mapOutline,      route: "/prova-dia",               color: DS.purple },
        { label: "Mapa Interativo", desc: "Acompanhamento em tempo real",   icon: radioOutline,    route: "/mapa-interativo-prova",   color: DS.orange },
        { label: "Vencedor do Dia", desc: "Resultados e destaques",         icon: trophyOutline,   route: "/vencedor-dia",            color: DS.yellow },
      ],
    },
    {
      title: "Classificações",
      items: [
        { label: "Ranking Ciclistas", desc: "Classificação geral individual", icon: ribbonOutline, route: "/classificacao-ciclistas", color: DS.green },
        { label: "Ranking Equipas",   desc: "Classificação por equipa",       icon: medalOutline,  route: "/classificacao-equipas",  color: DS.pink },
      ],
    },
    {
      title: "Atletas & Equipas",
      items: [
        { label: "Ciclistas", desc: "Todos os ciclistas inscritos", icon: bicycleOutline, route: "/pilotos",  color: DS.blue },
        { label: "Equipas",   desc: "Equipas participantes",        icon: peopleOutline,  route: "/equipas",  color: DS.orange },
      ],
    },
  ];

  return (
    <IonPage style={{ "--background": DS.bg } as any}>
      <Toolbar title="Competições" />
      <IonContent
        style={{
          "--background": DS.bg,
          "--color": DS.text,
          "--padding-start": "16px",
          "--padding-end": "16px",
          "--padding-bottom": "80px",
        } as any}
      >
        {/* Header */}
        <div style={{ padding: "28px 0 24px" }}>
          <p style={{
            fontSize: 11, fontWeight: 700, letterSpacing: "3px",
            textTransform: "uppercase", color: DS.blue, margin: "0 0 6px",
          }}>
            Plataforma
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: DS.text, margin: 0, letterSpacing: "-0.5px" }}>
            Competições
          </h1>
        </div>

        {sections.map((section) => (
          <div key={section.title} style={{ marginBottom: 32 }}>
            <p style={{
              fontSize: 11, fontWeight: 700, letterSpacing: "2.5px",
              textTransform: "uppercase", color: DS.text3, margin: "0 0 10px 2px",
            }}>
              {section.title}
            </p>

            <div style={{
              background: DS.surface,
              border: `1px solid ${DS.border}`,
              borderRadius: 18,
              overflow: "hidden",
            }}>
              {section.items.map((item, idx) => (
                <div
                  key={item.route}
                  className="ion-activatable"
                  onClick={() => history.push(item.route)}
                  onPointerDown={() => setPressedRoute(item.route)}
                  onPointerUp={() => setPressedRoute(null)}
                  onPointerLeave={() => setPressedRoute(null)}
                  style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "15px 16px",
                    cursor: "pointer",
                    borderBottom: idx < section.items.length - 1 ? `1px solid ${DS.border}` : "none",
                    background: pressedRoute === item.route ? `${item.color}0A` : "transparent",
                    transition: "background 0.15s",
                    userSelect: "none",
                    WebkitUserSelect: "none",
                  } as any}
                >
                  <IonRippleEffect />

                  <div style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: `${item.color}18`,
                    border: `1px solid ${item.color}35`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    <IonIcon icon={item.icon} style={{ fontSize: 20, color: item.color }} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: DS.text, lineHeight: 1.3 }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: 12, color: DS.text3, marginTop: 2, lineHeight: 1.4 }}>
                      {item.desc}
                    </div>
                  </div>

                  <IonIcon icon={chevronForwardOutline} style={{ fontSize: 16, color: DS.text3, flexShrink: 0 }} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </IonContent>
    </IonPage>
  );
};

export default Tab5;