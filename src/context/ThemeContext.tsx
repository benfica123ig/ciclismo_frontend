// Contexto de tema da aplicação (modo escuro / modo claro).
// Aplica variáveis CSS dinamicamente ao documento e persiste a preferência no localStorage.
import React, { createContext, useContext, useState, useEffect } from "react";

// Tipos do contexto de tema
interface ThemeContextType {
  isDark: boolean;          // true = modo escuro, false = modo claro
  toggleTheme: () => void;  // alterna entre os dois temas
}

// Contexto com valores padrão (modo escuro por defeito)
export const ThemeContext = createContext<ThemeContextType>({
  isDark: true,
  toggleTheme: () => {},
});

/* ── Variáveis CSS para o tema escuro ─────────────────────────────────────── */
const DARK: Record<string, string> = {
  /* Design tokens */
  "--v-bg":        "#0A0A0A",
  "--v-surface":   "#111111",
  "--v-surface-2": "#1A1A1A",
  "--v-surface-3": "#222222",
  "--v-border":    "#1F1F1F",
  "--v-border-2":  "#2A2A2A",
  "--v-text":      "#FFFFFF",
  "--v-text-2":    "#A1A1AA",
  "--v-text-3":    "#52525B",
  /* Substituições das variáveis do Ionic */
  "--ion-background-color":     "#0A0A0A",
  "--ion-background-color-rgb": "10,10,10",
  "--ion-text-color":           "#FFFFFF",
  "--ion-text-color-rgb":       "255,255,255",
  "--ion-toolbar-background":   "#111111",
  "--ion-toolbar-color":        "#FFFFFF",
  "--ion-item-background":      "#111111",
  "--ion-card-background":      "#1A1A1A",
  "--ion-border-color":         "#1F1F1F",
};

/* ── Variáveis CSS para o tema claro ──────────────────────────────────────── */
const LIGHT: Record<string, string> = {
  /* Design tokens */
  "--v-bg":        "#F5F5F5",
  "--v-surface":   "#FFFFFF",
  "--v-surface-2": "#EFEFEF",
  "--v-surface-3": "#E5E5E5",
  "--v-border":    "#E0E0E0",
  "--v-border-2":  "#CCCCCC",
  "--v-text":      "#0F0F0F",
  "--v-text-2":    "#555555",
  "--v-text-3":    "#888888",
  /* Substituições das variáveis do Ionic */
  "--ion-background-color":     "#F5F5F5",
  "--ion-background-color-rgb": "245,245,245",
  "--ion-text-color":           "#0F0F0F",
  "--ion-text-color-rgb":       "15,15,15",
  "--ion-toolbar-background":   "#FFFFFF",
  "--ion-toolbar-color":        "#0F0F0F",
  "--ion-item-background":      "#FFFFFF",
  "--ion-card-background":      "#EFEFEF",
  "--ion-border-color":         "#E0E0E0",
};

// Aplica as variáveis CSS correspondentes ao tema escolhido no elemento raiz do documento
function applyTheme(isDark: boolean) {
  const root = document.documentElement;
  const vars = isDark ? DARK : LIGHT;
  // Define cada variável CSS no elemento <html>
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  // Adiciona/remove classes no <body> para permitir estilização adicional via CSS
  document.body.classList.toggle("light-mode", !isDark);
  document.body.classList.toggle("dark-mode", isDark);
}

/* ── Provider do tema ─────────────────────────────────────────────────────── */
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // Inicializa com o tema guardado no localStorage (escuro por defeito se não houver preferência)
  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem("velox-theme") !== "light";
  });

  // Sempre que o tema mudar, aplica as novas variáveis CSS
  useEffect(() => {
    applyTheme(isDark);
  }, [isDark]);

  // Alterna o tema e guarda a nova preferência no localStorage
  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem("velox-theme", next ? "dark" : "light");
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Hook para aceder ao contexto de tema em qualquer componente
export const useTheme = () => useContext(ThemeContext);
