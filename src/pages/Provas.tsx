// Página de calendário de Provas.
// Mostra um calendário mensal com as provas marcadas, permitindo adicionar/remover provas.
import React, { useEffect, useMemo, useState } from "react";
import { IonContent, IonPage } from "@ionic/react";
import Toolbar from "../components/Toolbar";

// Interface de uma marcação de prova no calendário
interface MarcacaoProva {
  id: string;
  datetime: string;
  localInicio: string;
  localFim: string;
}

const PROVAS_2026_KEY = "provas_2026_marcacoes";
const TODAY = new Date();
const YEAR = TODAY.getFullYear();

const DS = {
  bg: "var(--v-bg)",
  surface: "var(--v-surface)",
  surface2: "var(--v-surface-2)",
  border: "var(--v-border)",
  blue: "#3B82F6",
  yellow: "#F59E0B",
  red: "#EF4444",
  green: "#22C55E",
  text: "var(--v-text)",
  text2: "var(--v-text-2)",
  text3: "var(--v-text-3)",
};

const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const WEEK_DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

// Todas as freguesias da Ilha Terceira (ordenadas alfabeticamente)
const FREGUESIAS_TERCEIRA = [
  "Agualva",
  "Altares",
  "Angra do Heroísmo",
  "Biscoitos",
  "Cinco Ribeiras",
  "Doze Ribeiras",
  "Feteira",
  "Fonte do Bastardo",
  "Fontinhas",
  "Lajes",
  "Porto Judeu",
  "Porto Martins",
  "Posto Santo",
  "Praia da Vitória",
  "Quatro Ribeiras",
  "Raminho",
  "Santa Bárbara",
  "São Bartolomeu de Regatos",
  "São Bento",
  "São Mateus da Calheta",
  "São Sebastião",
  "Serreta",
  "Terra Chã",
  "Vila Nova",
];

const ProvasPage: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState(TODAY.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(TODAY.getDate());
  const [selectedTime, setSelectedTime] = useState("10:00");
  const [selectedInicio, setSelectedInicio] = useState("");
  const [selectedFim, setSelectedFim] = useState("");
  const [selectedMarcacaoId, setSelectedMarcacaoId] = useState<string | null>(null);
  const [marcacoes, setMarcacoes] = useState<MarcacaoProva[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(PROVAS_2026_KEY);
    if (saved) {
      try {
        setMarcacoes(JSON.parse(saved));
      } catch (error) {
        console.error("Erro ao carregar marcações de 2026:", error);
      }
    }
  }, []);

  const marcacoesOrdenadas = useMemo(() => {
    return [...marcacoes].sort((a, b) => {
      const timeA = new Date(a.datetime).getTime();
      const timeB = new Date(b.datetime).getTime();
      return timeA - timeB;
    });
  }, [marcacoes]);

  const saveMarcacoes = (next: MarcacaoProva[]) => {
    setMarcacoes(next);
    localStorage.setItem(PROVAS_2026_KEY, JSON.stringify(next));
  };

  const formatDateTime = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("pt-PT", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const formatOnlyTime = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "--:--";
    return new Intl.DateTimeFormat("pt-PT", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const firstDay = new Date(YEAR, selectedMonth, 1).getDay();
  const daysInMonth = new Date(YEAR, selectedMonth + 1, 0).getDate();
  const leadingEmptyDays = (firstDay + 6) % 7;

  const daysGrid = useMemo(() => {
    const cells: Array<number | null> = [];
    for (let i = 0; i < leadingEmptyDays; i += 1) cells.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [leadingEmptyDays, daysInMonth]);

  const isDayMarked = (day: number) => {
    return marcacoes.some((m) => {
      const date = new Date(m.datetime);
      return (
        date.getFullYear() === YEAR &&
        date.getMonth() === selectedMonth &&
        date.getDate() === day
      );
    });
  };

  const selectedDayMarcacoes = useMemo(() => {
    if (!selectedDay) return [] as MarcacaoProva[];

    return marcacoes
      .filter((m) => {
        const date = new Date(m.datetime);
        return (
          date.getFullYear() === YEAR &&
          date.getMonth() === selectedMonth &&
          date.getDate() === selectedDay
        );
      })
      .sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());
  }, [marcacoes, selectedDay, selectedMonth]);

  const handleMarcarProva = () => {
    if (!selectedDay) {
      alert("Escolhe primeiro um dia no calendário.");
      return;
    }

    const [hours, minutes] = selectedTime.split(":").map(Number);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
      alert("Escolhe uma hora válida.");
      return;
    }

    const inicio = selectedInicio.trim();
    const fim = selectedFim.trim();
    if (!inicio || !fim) {
      alert("Indica onde a prova começa e onde acaba.");
      return;
    }

    const date = new Date(YEAR, selectedMonth, selectedDay, hours, minutes, 0);

    const novaMarcacao: MarcacaoProva = {
      id: String(Date.now()),
      datetime: date.toISOString(),
      localInicio: inicio,
      localFim: fim,
    };
    saveMarcacoes([...marcacoes, novaMarcacao]);
    alert("Prova marcada com sucesso.");
    setSelectedInicio("");
    setSelectedFim("");
  };

  const handleRemoverMarcacao = (id: string) => {
    const next = marcacoes.filter((m) => m.id !== id);
    saveMarcacoes(next);
    setSelectedMarcacaoId(null);
  };

  return (
    <IonPage style={{ "--background": DS.bg } as any}>
      <Toolbar title="Competições" />
      <IonContent style={{ "--background": DS.bg, "--padding-start": "16px", "--padding-end": "16px", "--padding-bottom": "80px" } as any}>

        {/* Header */}
        <div style={{ padding: "28px 0 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ width: 4, height: 28, borderRadius: 4, background: DS.yellow }} />
            <h1 style={{ fontSize: 22, fontWeight: 800, color: DS.text, margin: 0, letterSpacing: "-0.5px" }}>
              Calendário de Provas {YEAR}
            </h1>
          </div>
          <p style={{ fontSize: 13, color: DS.text3, margin: "0 0 0 14px" }}>
            Seleciona o mês e o dia para marcar uma prova
          </p>
        </div>

        {/* Month navigation */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <button
            disabled={selectedMonth === 0}
            onClick={() => setSelectedMonth((prev) => Math.max(0, prev - 1))}
            style={{
              background: DS.surface,
              border: `1px solid ${DS.border}`,
              borderRadius: 10,
              padding: "8px 14px",
              color: selectedMonth === 0 ? DS.text3 : DS.text,
              fontWeight: 700,
              fontSize: 13,
              cursor: selectedMonth === 0 ? "not-allowed" : "pointer",
            }}
          >
            ‹ Anterior
          </button>

          <span style={{ fontSize: 15, fontWeight: 800, color: DS.text, letterSpacing: "-0.3px" }}>
            {MONTHS[selectedMonth]} {YEAR}
          </span>

          <button
            disabled={selectedMonth === 11}
            onClick={() => setSelectedMonth((prev) => Math.min(11, prev + 1))}
            style={{
              background: DS.surface,
              border: `1px solid ${DS.border}`,
              borderRadius: 10,
              padding: "8px 14px",
              color: selectedMonth === 11 ? DS.text3 : DS.text,
              fontWeight: 700,
              fontSize: 13,
              cursor: selectedMonth === 11 ? "not-allowed" : "pointer",
            }}
          >
            Próximo ›
          </button>
        </div>

        {/* Calendar grid */}
        <div style={{ background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 16, padding: "16px 12px", marginBottom: 20 }}>
          {/* Week day headers */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 8 }}>
            {WEEK_DAYS.map((wd) => (
              <div key={wd} style={{ textAlign: "center", fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: DS.text3, padding: "4px 0" }}>
                {wd}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
            {daysGrid.map((day, index) => {
              if (!day) return <div key={`empty-${index}`} style={{ height: 38 }} />;
              const isSelected = selectedDay === day;
              const marked = isDayMarked(day);
              return (
                <button
                  key={`${selectedMonth}-${day}`}
                  type="button"
                  onClick={() => { setSelectedDay(day); setSelectedMarcacaoId(null); }}
                  style={{
                    height: 38,
                    borderRadius: 9,
                    border: isSelected ? `2px solid ${DS.yellow}` : `1px solid ${DS.border}`,
                    background: isSelected ? `${DS.yellow}22` : "transparent",
                    color: isSelected ? DS.yellow : DS.text,
                    fontWeight: marked ? 800 : 500,
                    fontSize: 13,
                    position: "relative",
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  {day}
                  {marked && (
                    <span style={{
                      position: "absolute", bottom: 4, left: "50%", transform: "translateX(-50%)",
                      width: 5, height: 5, borderRadius: "50%", background: DS.yellow, display: "block",
                    }} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected day events */}
          {selectedDay && (
            <div style={{ marginTop: 14, borderTop: `1px solid ${DS.border}`, paddingTop: 12 }}>
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: DS.text3, margin: "0 0 8px" }}>
                Dia {selectedDay} — {MONTHS[selectedMonth]}
              </p>
              {selectedDayMarcacoes.length === 0 ? (
                <p style={{ fontSize: 13, color: DS.text3, margin: 0 }}>Sem provas marcadas neste dia.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {selectedDayMarcacoes.map((marcacao) => {
                    const isSel = selectedMarcacaoId === marcacao.id;
                    return (
                      <button
                        key={marcacao.id}
                        type="button"
                        onClick={() => setSelectedMarcacaoId(isSel ? null : marcacao.id)}
                        style={{
                          background: isSel ? `${DS.yellow}18` : DS.surface2 ?? DS.bg,
                          border: `1px solid ${isSel ? DS.yellow : DS.border}`,
                          borderRadius: 10,
                          padding: "10px 12px",
                          textAlign: "left",
                          cursor: "pointer",
                        }}
                      >
                        <span style={{ fontSize: 13, fontWeight: 700, color: DS.yellow, marginRight: 8 }}>
                          {formatOnlyTime(marcacao.datetime)}
                        </span>
                        <span style={{ fontSize: 13, color: DS.text }}>
                          {marcacao.localInicio} → {marcacao.localFim}
                        </span>
                      </button>
                    );
                  })}
                  {selectedMarcacaoId && (
                    <button
                      type="button"
                      onClick={() => handleRemoverMarcacao(selectedMarcacaoId)}
                      style={{
                        background: `${DS.red}15`,
                        border: `1px solid ${DS.red}50`,
                        borderRadius: 10,
                        padding: "10px 14px",
                        color: DS.red,
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: "pointer",
                        textAlign: "center",
                      }}
                    >
                      Remover prova selecionada
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Form section */}
        <div style={{ background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 16, padding: "18px 16px", marginBottom: 20 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: DS.text3, margin: "0 0 14px" }}>
            Marcar Nova Prova
          </p>

          <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: DS.text3, display: "block", marginBottom: 6 }}>
            Hora
          </label>
          <input
            type="time"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            style={{
              width: "100%",
              padding: "11px 12px",
              borderRadius: 10,
              border: `1px solid ${DS.border}`,
              background: DS.surface2 ?? DS.bg,
              color: DS.text,
              fontSize: 14,
              marginBottom: 14,
              boxSizing: "border-box",
            }}
          />

          <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: DS.text3, display: "block", marginBottom: 6 }}>
            Local de início
          </label>
          <select
            value={selectedInicio}
            onChange={(e) => setSelectedInicio(e.target.value)}
            style={{
              width: "100%",
              padding: "11px 12px",
              borderRadius: 10,
              border: `1px solid ${DS.border}`,
              background: DS.surface2 ?? DS.bg,
              color: selectedInicio ? DS.text : DS.text3,
              fontSize: 14,
              marginBottom: 14,
              boxSizing: "border-box",
              appearance: "auto",
            }}
          >
            <option value="" disabled>-- Selecionar freguesia --</option>
            {FREGUESIAS_TERCEIRA.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>

          <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: DS.text3, display: "block", marginBottom: 6 }}>
            Local de chegada
          </label>
          <select
            value={selectedFim}
            onChange={(e) => setSelectedFim(e.target.value)}
            style={{
              width: "100%",
              padding: "11px 12px",
              borderRadius: 10,
              border: `1px solid ${DS.border}`,
              background: DS.surface2 ?? DS.bg,
              color: selectedFim ? DS.text : DS.text3,
              fontSize: 14,
              marginBottom: 18,
              boxSizing: "border-box",
              appearance: "auto",
            }}
          >
            <option value="" disabled>-- Selecionar freguesia --</option>
            {FREGUESIAS_TERCEIRA.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleMarcarProva}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: 12,
              border: "none",
              background: DS.yellow,
              color: "#1a1a1a",
              fontWeight: 800,
              fontSize: 15,
              letterSpacing: "0.5px",
              cursor: "pointer",
              boxShadow: `0 4px 16px ${DS.yellow}40`,
            }}
          >
            Marcar Prova
          </button>
        </div>

        {/* All events list */}
        <div style={{ marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <div style={{ width: 3, height: 20, borderRadius: 4, background: DS.blue }} />
            <p style={{ fontSize: 13, fontWeight: 800, color: DS.text, margin: 0, letterSpacing: "-0.2px" }}>
              Todas as Marcações
            </p>
          </div>

          {marcacoesOrdenadas.length === 0 ? (
            <div style={{ background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 14, padding: "20px 16px", textAlign: "center" }}>
              <p style={{ fontSize: 14, color: DS.text3, margin: 0 }}>Ainda não existem provas marcadas para 2026.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {marcacoesOrdenadas.map((marcacao) => (
                <div key={marcacao.id} style={{ background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 14, padding: "14px 16px", display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: `${DS.blue}18`, border: `1px solid ${DS.blue}30`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: DS.blue, lineHeight: 1 }}>
                      {new Date(marcacao.datetime).getDate()}
                    </span>
                    <span style={{ fontSize: 9, color: DS.blue, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                      {MONTHS[new Date(marcacao.datetime).getMonth()].slice(0, 3)}
                    </span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: DS.text, margin: "0 0 2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {marcacao.localInicio} → {marcacao.localFim}
                    </p>
                    <p style={{ fontSize: 12, color: DS.text3, margin: 0 }}>
                      {formatDateTime(marcacao.datetime)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </IonContent>
    </IonPage>
  );
};

export default ProvasPage;