// Contexto de autenticação da aplicação.
// Fornece o estado de login (token JWT) a todos os componentes filhos.
import React, { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

// Tipos disponíveis no contexto de autenticação
interface AuthContextType {
  isAuthenticated: boolean;          // true se o utilizador estiver autenticado
  authLoading: boolean;              // true enquanto o token está a ser validado
  user: any;                         // dados do utilizador extraídos do token JWT
  login: (token: string) => void;    // função para fazer login com um token
  logout: () => void;                // função para terminar sessão
}

// Criação do contexto (undefined por defeito até ser fornecido pelo Provider)
export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

// Provider que envolve a app e disponibiliza o estado de autenticação
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true); // começa a true enquanto valida
  const [user, setUser] = useState<any>(null);

  // Ao carregar o componente, verifica se já existe um token guardado no localStorage
  useEffect(() => {
    console.log("Verificando token no AuthContext...");
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode<any>(token);
        console.log("Token decodificado:", decoded);

        // Valida o token contra o backend para garantir que ainda é válido
        fetch("http://localhost:8000/api/validate-token", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        })
          .then((response) => {
            if (response.ok) {
              // Token válido — atualiza o estado com os dados do utilizador
              setUser(decoded);
              setIsAuthenticated(true);
            } else {
              throw new Error("Token inválido");
            }
          })
          .catch((error) => {
            // Token inválido ou expirado — limpa o estado e o localStorage
            console.error("Erro ao validar token:", error);
            localStorage.removeItem("token");
            setIsAuthenticated(false);
            setUser(null);
          })
          .finally(() => setAuthLoading(false));
      } catch (error) {
        // Erro ao descodificar — token corrompido ou malformado
        console.error("Erro ao decodificar token:", error);
        localStorage.removeItem("token");
        setIsAuthenticated(false);
        setUser(null);
        setAuthLoading(false);
      }
    } else {
      console.log("Nenhum token encontrado no localStorage.");
      setAuthLoading(false); // sem token, auth já está resolvida
    }
  }, []);

  // Guarda o token no localStorage, descodifica os dados e marca como autenticado
  const login = (token: string) => {
    console.log("Fazendo login com token:", token);
    localStorage.setItem("token", token);
    const decoded = jwtDecode<any>(token);
    setUser(decoded);
    setIsAuthenticated(true);
  };

  // Remove o token e limpa o estado — o utilizador fica desautenticado
  const logout = () => {
    console.log("Fazendo logout...");
    localStorage.removeItem("token");
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, authLoading, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para aceder ao contexto de autenticação facilmente
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
};
