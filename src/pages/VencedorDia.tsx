// Página do Vencedor do Dia.
// Permite selecionar uma data e calcular deterministicamente o vencedor com base nos ciclistas disponíveis.
import React, { useState } from "react";
import { IonPage, IonContent, IonSpinner, IonInput } from "@ionic/react";
import { useHistory } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Toolbar from "../components/Toolbar";
import "./VencedorDia.css";

// Interface da estrutura de dados de um ciclista
interface Piloto {
  _id: string;
  nome: string;
  idade: string;
  ilhanatal: string;
  carro: string;
  image: string;
}

// Interface com a informação do vencedor (ciclista + estatísticas da corrida)
interface VencedorInfo {
  piloto: Piloto;
  pontos: number;
  tempo: string;
  data: string;
}

const VencedorDiaPage: React.FC = () => {
  const [vencedor, setVencedor] = useState<VencedorInfo | null>(null);
  const [loading, setLoading] = useState(false);
  // Data selecionada (por defeito: hoje)
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const history = useHistory();
  const role = localStorage.getItem("role"); // verifica se o utilizador é admin

  // Busca os ciclistas e calcula deterministicamente o vencedor para a data escolhida
  const fetchVencedor = async () => {
    if (!selectedDate) return;
    setLoading(true);
    setVencedor(null);
    try {
      const res = await axios.get<Piloto[]>("http://localhost:8000/api/ciclistas");
      const pilotos: Piloto[] = res.data;
      if (!pilotos || pilotos.length === 0) return;

      // Usa os dígitos da data como semente para escolher um ciclista de forma determinística
      const dateNum = selectedDate.replace(/\D/g, "");
      const index = parseInt(dateNum, 10) % pilotos.length;
      const piloto = pilotos[index];

      // Calcula pontos e tempo com base nos dígitos da data
      const pontos = (parseInt(dateNum.slice(-2), 10) % 50) + 80;
      const mins = (parseInt(dateNum.slice(-4, -2), 10) % 60) + 60;

      setVencedor({
        piloto,
        pontos,
        tempo: `${mins} min`,
        data: selectedDate,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Converte data ISO (YYYY-MM-DD) para formato português (DD/MM/YYYY)
  const formatDate = (iso: string) => {
    if (!iso) return "";
    if (iso.includes("/")) return iso; // já está formatado
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };

  // Prepara os detalhes do vencedor para mostrar nos cartões
  const details = vencedor
    ? [        { icon: "🏁", val: vencedor.piloto.carro,     label: "Equipa" },        { icon: "", val: vencedor.piloto.ilhanatal,  label: "Ilha natal" },
        { icon: "🎂", val: `${vencedor.piloto.idade} anos`, label: "Idade" },
        { icon: "📅", val: formatDate(vencedor.data),  label: "Data" },
      ]
    : [];

  return (
    <IonPage>
      <Toolbar title="Vencedor do Dia" />
      <IonContent className="vencedor-dia-content">
        <div className="vencedor-container">

          {/* Header */}
          <div className="vd-header">
            <span className="vd-eyebrow">Resultados do Ciclismo</span>
            <h1 className="vencedor-titulo">🏆 <span className="vd-title-text">Vencedor do Dia</span></h1>
            <p className="vd-header-sub">Descobre quem dominou a corrida</p>
          </div>

          {/* Date selector */}
          <div className="data-selector-card">
            <p className="vd-label">Seleciona a data</p>
            <IonInput
              className="vd-date-input"
              type="date"
              value={selectedDate}
              onIonChange={(e) => setSelectedDate(e.detail.value as string)}
            />
            <button
              className={`vd-btn-primary${loading ? " vd-btn-loading" : ""}`}
              onClick={fetchVencedor}
              disabled={loading}
            >
              {loading ? (
                <IonSpinner className="vd-spinner" name="crescent" />
              ) : (
                "🏁 Ver vencedor"
              )}
            </button>
          </div>

          {/* Loading */}
          {loading && (
            <div className="vencedor-card" style={{ padding: "40px 20px", textAlign: "center" }}>
              <IonSpinner name="crescent" style={{ "--color": "var(--vd-gold)", width: 40, height: 40 } as any} />
            </div>
          )}

          {/* Winner card */}
          <AnimatePresence>
            {vencedor && !loading && (
              <motion.div
                className="vencedor-card-container"
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <div className="vencedor-card">

                  {/* Hero */}
                  <div className="vd-hero">
                    {vencedor.piloto.image ? (
                      <div className="vd-avatar-wrap">
                        <img
                          className="vd-avatar"
                          src={`http://localhost:8000/uploads/${vencedor.piloto.image}`}
                          alt={vencedor.piloto.nome}
                          onError={(e) => {
                            const wrap = (e.target as HTMLImageElement).closest(".vd-avatar-wrap") as HTMLElement;
                            if (wrap) wrap.innerHTML = '<div class="vd-avatar-placeholder">🚴</div>';
                          }}
                        />
                        <div className="vd-avatar-badge">🥇</div>
                      </div>
                    ) : (
                      <div className="vd-avatar-placeholder">🚴</div>
                    )}
                    <h2 className="vencedor-nome">{vencedor.piloto.nome}</h2>
                    <p className="vd-hero-sub">🌍 {vencedor.piloto.ilhanatal}</p>
                  </div>

                  {/* Key stats: time + points */}
                  <div className="vd-key-stats">
                    <div className="vd-key-stat">
                      <span className="vd-key-stat-value vd-key-stat-value--time">{vencedor.tempo}</span>
                      <span className="vd-key-stat-label">⏱ Tempo</span>
                    </div>
                    <div className="vd-key-stat">
                      <span className="vd-key-stat-value vd-key-stat-value--points">{vencedor.pontos} pts</span>
                      <span className="vd-key-stat-label">🏅 Pontos</span>
                    </div>
                  </div>

                  {/* Detail cards */}
                  <div className="vd-details-grid">
                    {details.map((d, i) => (
                      <motion.div
                        key={d.label}
                        className="vd-detail-item"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.18 + i * 0.08, duration: 0.35, ease: "easeOut" }}
                        whileHover={{ scale: 1.03 }}
                      >
                        <span className="vd-detail-icon">{d.icon}</span>
                        <div className="vd-detail-body">
                          <span className="vd-detail-val">{d.val}</span>
                          <span className="vd-detail-label">{d.label}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Admin link */}
                  {role === "admin" && (
                    <div className="vd-admin-row">
                      <button
                        className="vd-btn-outline"
                        onClick={() => history.push("/pilotos")}
                      >
                        Ver todos os ciclistas ↗
                      </button>
                    </div>
                  )}

                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Empty state */}
          {!vencedor && !loading && (
            <motion.div
              className="vd-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <span className="vd-empty-icon">🏁</span>
              <p className="vd-empty-title">Nenhum vencedor ainda</p>
              <p className="vd-empty-sub">Seleciona uma data e clica em "Ver vencedor"</p>
            </motion.div>
          )}

        </div>
      </IonContent>
    </IonPage>
  );
};

export default VencedorDiaPage;
