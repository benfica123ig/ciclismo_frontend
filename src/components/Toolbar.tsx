// Componente reutilizável de cabeçalho (toolbar).
// Mostra o título da página, botão de menu lateral ou voltar, e botão de alternncia de tema.
import React from "react";
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonMenuButton,
} from "@ionic/react";
import { useHistory } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

// Props aceites pelo Toolbar
interface ToolbarProps {
  title: string;              // título da página
  showBackButton?: boolean;   // mostra botão de voltar (false por defeito)
  showMenuButton?: boolean;   // mostra botão do menu lateral (true por defeito)
}

// Ícone SVG do sol (para alternar para modo claro)
const SunIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1" x2="12" y2="3"/>
    <line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/>
    <line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
);

// Ícone SVG da lua (para alternar para modo escuro)
const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
);

// Componente Toolbar com valores por defeito: sem botão de voltar, com botão de menu
const Toolbar: React.FC<ToolbarProps> = ({
  title,
  showBackButton = false,
  showMenuButton = true,
}) => {
  const history = useHistory();
  const { isDark, toggleTheme } = useTheme(); // acede ao tema atual e à função de alternncia

  return (
    <IonHeader
      className="velox-header"
      style={{ "--background": "var(--v-surface)", "--border-color": "var(--v-border)" } as any}
    >
      <IonToolbar
        className="velox-toolbar"
        style={{ "--background": "var(--v-surface)", "--color": "var(--v-text)", "--border-color": "var(--v-border)", "--min-height": "56px" } as any}
      >
        <IonButtons slot="start">
          {showBackButton ? (
            <IonButton
              onClick={() => history.goBack()}
              style={{ "--color": "var(--v-text-2)", "--padding-start": "8px" } as any}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </IonButton>
          ) : showMenuButton ? (
            <IonMenuButton autoHide={false} style={{ "--color": "var(--v-text-2)" } as any} />
          ) : null}
        </IonButtons>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <span className="velox-brand">Ciclismo</span>
          <span className="velox-page-title">{title}</span>
        </div>

        <IonButtons slot="end">
          <IonButton
            onClick={toggleTheme}
            style={{
              "--color": isDark ? "#A1A1AA" : "#555555",
              "--padding-end": "4px",
            } as any}
            title={isDark ? "Mudar para modo claro" : "Mudar para modo escuro"}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>
  );
};

export default Toolbar;

