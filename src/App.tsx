// Componente raiz da aplicação Ionic/React.
// Define a estrutura de navegação (menu lateral + rotas) e protege rotas de admin.
import React, { useState, useContext } from "react";
import { motion } from "framer-motion";
import LiveRide from "./pages/LiveRide";
import {
  IonApp,
  IonRouterOutlet,
  IonMenu,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonSplitPane,
  IonIcon,
} from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { Route, Redirect, useHistory, useLocation } from "react-router-dom";
import {
  home,
  people,
  trophy,
  calendar,
  map,
  school,
  flag,
  podium,
  chevronUp,
  chevronDown,
  helpCircle,
  shield,
  logOut,
} from "ionicons/icons";

// Importações das páginas principais da aplicação
import Home from "./pages/Home";
import Profile from "./pages/Tab2";
import Forum from "./pages/Tab3";
import Chat from "./pages/Tab4";
import Explore from "./pages/Tab5";

// Importações de páginas secundárias e de conteúdo
import Register from "./pages/Register";
import Pilotos from "./pages/Pilotos";
import Equipas from "./pages/Equipas";
import ClassificacaoCiclistas from "./pages/ClassificacaoCiclistas";
import ClassificacaoEquipas from "./pages/ClassificacaoEquipas";
import AdminSupport from "./pages/AdminSupport";
import InsertPiloto from "./pages/InsertPiloto";
import InsertProva from "./pages/InsertProva";
import InsertEquipa from "./pages/InsertEquipa";
import UserSupport from "./pages/UserSupport";
import Login from "./pages/Login";
import ProvaDia from "./pages/ProvaDia";
import MapaInterativoProva from "./pages/MapaInterativoProva";
import VencedorDia from "./pages/VencedorDia";
import PesquisaCiclistas from "./pages/PesquisaCiclistas";
import PesquisaEquipas from "./pages/PesquisaEquipas";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import "@ionic/react/css/core.css";
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";
import "@ionic/react/css/padding.css";
import "@ionic/react/css/display.css";
import "./theme/variables.css";
import "./components/Toolbar.css"; // CSS para as tabs
// import "./components/TabBar.css"; // CSS para TabBar customizada
import ProvasPage from "./pages/Provas";

// Componente que protege rotas exclusivas de administrador.
// Redireciona para /login se não estiver autenticado, ou para /home se não tiver permissão.
const ProtectedRoute: React.FC<{
  component: React.ComponentType<any>;
  path: string;
  exact?: boolean;
  allowedRole: string;  // papel necessário para aceder à rota (ex: "admin")
}> = ({ component: Component, path, exact, allowedRole }) => {
  const authContext = useContext(AuthContext);
  
  // Se o contexto de autenticação não estiver disponível, redireciona para login
  if (!authContext) {
    return <Redirect to="/login" />;
  }

  const userRole = authContext.user?.role || null;
  const isAuthenticated = authContext.isAuthenticated || false;

  // Utilizador não autenticado — redireciona para a página de login
  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  // Utilizador autenticado mas sem o papel necessário — redireciona para o início
  if (userRole !== allowedRole) {
    return <Redirect to="/home" />;
  }

  return (
    <Route
      path={path}
      exact={exact}
      render={(props) => <Component {...props} />}
    />
  );
};

// Componente principal da app — contém o menu lateral e as rotas da aplicação
const AppContent: React.FC = () => {
  // Controla se as secções do menu estão expandidas ou colapsadas
  const [socialOpen, setSocialOpen] = useState(false);
  const [professionalOpen, setProfessionalOpen] = useState(false);

  const authContext = useContext(AuthContext);
  const userRole = authContext?.user?.role || null; // papel do utilizador (admin / user)

  // Abre a secção "Social" e fecha "Competições" se estiver aberta
  const toggleSocial = () => {
    setSocialOpen(!socialOpen);
    if (professionalOpen) setProfessionalOpen(false);
  };

  // Abre a secção "Competições" e fecha "Social" se estiver aberta
  const toggleProfessional = () => {
    setProfessionalOpen(!professionalOpen);
    if (socialOpen) setSocialOpen(false);
  };

  return (
    <IonReactRouter>
      <IonSplitPane contentId="main-content">
        <IonMenu contentId="main-content" type="overlay">
          <IonHeader>
            <IonToolbar style={{ "--background": "var(--v-surface)", "--color": "#fff", "--border-color": "var(--v-border)" } as any}>
              <IonTitle style={{ fontSize: "13px", fontWeight: 800, letterSpacing: "3px", textTransform: "uppercase", color: "#3B82F6" }}>Ciclismo</IonTitle>
            </IonToolbar>
          </IonHeader>
          <IonContent style={{ "--background": "var(--v-bg)", "--color": "#fff" } as any}>
            <IonList style={{ background: "transparent", padding: "8px 12px" }}>
              <IonItem routerLink="/home" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent", borderRadius: "10px", marginBottom: "2px" }}>
                <IonIcon icon={home} slot="start" style={{ color: "var(--v-text-3)" }} />
                <IonLabel style={{ fontSize: "15px", fontWeight: 600 }}>Início</IonLabel>
              </IonItem>
              
              <IonItem button onClick={toggleSocial} style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent", borderRadius: "10px", marginBottom: "2px" }}>
                <IonIcon icon={people} slot="start" style={{ color: "var(--v-text-3)" }} />
                <IonLabel style={{ fontSize: "15px", fontWeight: 600 }}>Social</IonLabel>
                <IonIcon icon={socialOpen ? chevronUp : chevronDown} slot="end" style={{ color: "var(--v-text-3)" }} />
              </IonItem>
              {socialOpen && (
                <IonList inset style={{ background: "transparent", marginLeft: "16px" }}>
                  <IonItem routerLink="/profile" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonLabel style={{ fontSize: "14px" }}>Perfil</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/forum" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonLabel style={{ fontSize: "14px" }}>Notícias</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/chat" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonLabel style={{ fontSize: "14px" }}>Chat</IonLabel>
                  </IonItem>
                </IonList>
              )}
              
              <IonItem button onClick={toggleProfessional} style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent", borderRadius: "10px", marginBottom: "2px" }}>
                <IonIcon icon={trophy} slot="start" style={{ color: "var(--v-text-3)" }} />
                <IonLabel style={{ fontSize: "15px", fontWeight: 600 }}>Competições</IonLabel>
                <IonIcon icon={professionalOpen ? chevronUp : chevronDown} slot="end" style={{ color: "var(--v-text-3)" }} />
              </IonItem>
              {professionalOpen && (
                <IonList inset style={{ background: "transparent", marginLeft: "16px" }}>
                  <IonItem routerLink="/explore" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonIcon icon={calendar} slot="start" style={{ color: "var(--v-text-3)" }} />
                    <IonLabel style={{ fontSize: "14px" }}>Competições</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/pilotos" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonIcon icon={flag} slot="start" style={{ color: "var(--v-text-3)" }} />
                    <IonLabel style={{ fontSize: "14px" }}>Ciclistas</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/equipas" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonIcon icon={people} slot="start" style={{ color: "var(--v-text-3)" }} />
                    <IonLabel style={{ fontSize: "14px" }}>Equipas</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/provas" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonIcon icon={school} slot="start" style={{ color: "var(--v-text-3)" }} />
                    <IonLabel style={{ fontSize: "14px" }}>Provas</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/prova-dia" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonIcon icon={calendar} slot="start" style={{ color: "var(--v-text-3)" }} />
                    <IonLabel style={{ fontSize: "14px" }}>Prova do Dia</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/vencedor-dia" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonIcon icon={podium} slot="start" style={{ color: "var(--v-text-3)" }} />
                    <IonLabel style={{ fontSize: "14px" }}>Vencedor do Dia</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/mapa-interativo-prova" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonIcon icon={map} slot="start" style={{ color: "var(--v-text-3)" }} />
                    <IonLabel style={{ fontSize: "14px" }}>Mapa Interativo</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/classificacao-ciclistas" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonIcon icon={podium} slot="start" style={{ color: "var(--v-text-3)" }} />
                    <IonLabel style={{ fontSize: "14px" }}>Ranking Ciclistas</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/pesquisa-ciclistas" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonIcon icon={flag} slot="start" style={{ color: "var(--v-text-3)" }} />
                    <IonLabel style={{ fontSize: "14px" }}>Pesquisa Ciclistas</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/classificacao-equipas" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonIcon icon={podium} slot="start" style={{ color: "var(--v-text-3)" }} />
                    <IonLabel style={{ fontSize: "14px" }}>Ranking Equipas</IonLabel>
                  </IonItem>
                  <IonItem routerLink="/pesquisa-equipas" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent" }}>
                    <IonIcon icon={people} slot="start" style={{ color: "var(--v-text-3)" }} />
                    <IonLabel style={{ fontSize: "14px" }}>Pesquisa Equipas</IonLabel>
                  </IonItem>
                </IonList>
              )}
              
              <IonItem routerLink="/support" routerDirection="none" style={{ "--background": "transparent", "--color": "var(--v-text-2)", "--border-color": "transparent", borderRadius: "10px", marginBottom: "2px" }}>
                <IonIcon icon={helpCircle} slot="start" style={{ color: "var(--v-text-3)" }} />
                <IonLabel style={{ fontSize: "15px", fontWeight: 600 }}>Suporte</IonLabel>
              </IonItem>
              
              {userRole === "admin" && (
                <IonItem routerLink="/admin/support" routerDirection="none" style={{ "--background": "transparent", "--color": "#3B82F6", "--border-color": "transparent", borderRadius: "10px", marginBottom: "2px" }}>
                  <IonIcon icon={shield} slot="start" style={{ color: "#3B82F6" }} />
                  <IonLabel style={{ fontSize: "15px", fontWeight: 700, color: "#3B82F6" }}>Admin</IonLabel>
                </IonItem>
              )}
              
              <IonItem
                button
                onClick={() => {
                  if (authContext) authContext.logout();
                  window.location.href = "/login";
                }}
                style={{ "--background": "transparent", "--color": "#EF4444", "--border-color": "transparent", borderRadius: "10px" }}
              >
                <IonIcon icon={logOut} slot="start" style={{ color: "#EF4444" }} />
                <IonLabel style={{ fontSize: "15px", fontWeight: 600, color: "#EF4444" }}>Sair</IonLabel>
              </IonItem>
            </IonList>
          </IonContent>
        </IonMenu>

        <div id="main-content" className="main-content-wrapper">
          <IonRouterOutlet>
            {/* Rotas públicas */}
            <Route exact path="/register" component={Register} />
            <Route exact path="/login" component={Login} />
            
            {/* Rotas principais com TabBar */}
            <Route exact path="/home" component={Home} />
            <Route exact path="/profile" component={Profile} />
            <Route exact path="/forum" component={Forum} />
            <Route exact path="/chat" component={Chat} />
            <Route exact path="/explore" component={Explore} />
            
            {/* Live Ride */}
            <Route exact path="/live-ride" component={LiveRide} />
            
            {/* Rotas de conteúdo */}
            <Route exact path="/pilotos" component={Pilotos} />
            <Route exact path="/equipas" component={Equipas} />
            <Route exact path="/provas" component={ProvasPage} />
            <Route exact path="/prova-dia" component={ProvaDia} />
            <Route exact path="/vencedor-dia" component={VencedorDia} />
            <Route exact path="/mapa-interativo-prova" component={MapaInterativoProva} />
            <Route exact path="/classificacao-ciclistas" component={ClassificacaoCiclistas} />
            <Route exact path="/classificacao-equipas" component={ClassificacaoEquipas} />
            <Route exact path="/pesquisa-ciclistas" component={PesquisaCiclistas} />
            <Route exact path="/pesquisa-equipas" component={PesquisaEquipas} />
            <Route exact path="/support" component={UserSupport} />
            
            {/* Rotas admin */}
            <ProtectedRoute path="/insert" component={InsertPiloto} exact allowedRole="admin" />
            <ProtectedRoute path="/insert-ciclista" component={InsertPiloto} exact allowedRole="admin" />
            <ProtectedRoute path="/insertprova" component={InsertProva} exact allowedRole="admin" />
            <ProtectedRoute path="/insert-equipa" component={InsertEquipa} exact allowedRole="admin" />
            <ProtectedRoute path="/edit-piloto/:id" component={InsertPiloto} exact allowedRole="admin" />
            <ProtectedRoute path="/edit-equipa/:id" component={InsertEquipa} exact allowedRole="admin" />
            <ProtectedRoute
              path="/admin/support"
              exact
              component={AdminSupport}
              allowedRole="admin"
            />
            
            <Redirect exact from="/" to="/login" />
            <Redirect exact from="/tab1" to="/home" />
            <Redirect exact from="/tab2" to="/profile" />
            <Redirect exact from="/tab3" to="/forum" />
            <Redirect exact from="/tab4" to="/chat" />
            <Redirect exact from="/tab5" to="/explore" />
          </IonRouterOutlet>
          
        </div>
      </IonSplitPane>
    </IonReactRouter>
  );
};

// Componente App — envolve toda a aplicação nos providers de tema e autenticação
const App: React.FC = () => {
  return (
    // ThemeProvider gere o modo escuro/claro globalmente
    <ThemeProvider>
      {/* AuthProvider gere a sessão do utilizador (token JWT) */}
      <AuthProvider>
        <IonApp>
          <AppContent />
        </IonApp>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;