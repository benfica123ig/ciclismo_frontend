// Página do Mapa da Prova do Dia.
// Mostra o percurso do dia num mapa interativo Leaflet com pontos de controlo.
import React, { useMemo, useState } from "react";
import { IonPage, IonContent } from "@ionic/react";
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Toolbar from "../components/Toolbar";
import "./ProvaDia.css";

const DS = {
  bg:       "var(--v-bg)",
  surface:  "var(--v-surface)",
  surface2: "var(--v-surface-2)",
  border:   "var(--v-border)",
  purple:   "#8B5CF6",
  blue:     "#3B82F6",
  green:    "#22C55E",
  red:      "#EF4444",
  text:     "var(--v-text)",
  text2:    "var(--v-text-2)",
  text3:    "var(--v-text-3)",
};

type ProvaInfo = {
  dia: number;
  nome: string;
  percurso: string;
  localInicio?: string;
  localFim?: string;
  hora?: string;
  distancia?: string;
};


type MarcacaoProva = {
  id: string;
  datetime: string;
  localInicio: string;
  localFim: string;
};

type LatLngTuple = [number, number];

const PROVAS_2026_KEY = "provas_2026_marcacoes";

const percursoDia22: LatLngTuple[] = [
  [38.7594, -27.1009],
  [38.7416, -27.1238],
  [38.7219, -27.1512],
  [38.7059, -27.1758],
  [38.6937, -27.2035],
  [38.6842, -27.2284],
  [38.6827, -27.2489],
  [38.6908, -27.2682],
  [38.7065, -27.2831],
  [38.7288, -27.2926],
  [38.7585, -27.2981],
  [38.7824, -27.3005],
  [38.7994, -27.2969],
];

const ilhaTerceiraBounds: [[number, number], [number, number]] = [
  [38.61, -27.41],
  [38.84, -27.02],
];

const locaisTerceira: Record<string, LatLngTuple> = {
  // Município de Praia da Vitória
  agualva:                   [38.7367, -27.0708],
  biscoitos:                 [38.7920, -27.2513],
  fontedebastardo:           [38.7236, -27.1153],
  fontinhas:                 [38.7281, -27.0817],
  lajes:                     [38.7594, -27.1009],
  portomartins:              [38.7155, -27.0631],
  praiadavitoria:            [38.7278, -27.0662],
  quatroribeiras:            [38.7978, -27.1875],
  vilanova:                  [38.7656, -27.0981],

  // Município de Angra do Heroísmo
  altares:                   [38.8028, -27.2588],
  angradoheroismo:           [38.6559, -27.2210],
  cincoribeiras:             [38.6614, -27.2978],
  dozeribeiras:              [38.6842, -27.3111],
  feteira:                   [38.6714, -27.1825],
  portojudeu:                [38.6617, -27.1500],
  postosanto:                [38.6889, -27.2117],
  raminho:                   [38.7833, -27.2667],
  santabarbara:              [38.7283, -27.2817],
  saobartolomeuderegatos:    [38.6358, -27.2889],
  saobento:                  [38.6806, -27.2294],
  saomateusdalcalheta:       [38.6394, -27.2914],
  saopedro:                  [38.6508, -27.2325],
  saosebastiao:              [38.6672, -27.1522],
  serreta:                   [38.7940, -27.3202],
  terracha:                  [38.6383, -27.2139],

  // Aliases normalizados
  angra:                     [38.6559, -27.2210],
  saobartolomeu:             [38.6358, -27.2889],
  saomateus:                 [38.6394, -27.2914],
  aeroporto:                 [38.7618, -27.0908],
  fonte:                     [38.7236, -27.1153],
  porto:                     [38.7155, -27.0631],
};

// Normaliza e remove acentos e espaços
const normalizarLocal = (valor: string): string =>
  valor
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");

const eCoordenadaValida = (coord: LatLngTuple | undefined): coord is LatLngTuple => {
  return Boolean(
    coord &&
      Number.isFinite(coord[0]) &&
      Number.isFinite(coord[1]) &&
      coord[0] >= -90 &&
      coord[0] <= 90 &&
      coord[1] >= -180 &&
      coord[1] <= 180
  );
};

const criarPercursoCurvo = (inicio: LatLngTuple, fim: LatLngTuple): LatLngTuple[] => {
  const midLat = (inicio[0] + fim[0]) / 2;
  const midLng = (inicio[1] + fim[1]) / 2;
  const deslocamentoLat = 0.012;
  const deslocamentoLng = -0.015;

  return [
    inicio,
    [
      inicio[0] * 0.65 + midLat * 0.35 + deslocamentoLat * 0.4,
      inicio[1] * 0.65 + midLng * 0.35 + deslocamentoLng * 0.4,
    ],
    [midLat + deslocamentoLat, midLng + deslocamentoLng],
    [
      fim[0] * 0.65 + midLat * 0.35 + deslocamentoLat * 0.2,
      fim[1] * 0.65 + midLng * 0.35 + deslocamentoLng * 0.2,
    ],
    fim,
  ];
};

const AjustarMapaAoPercurso: React.FC<{ bounds?: [[number,number],[number,number]] }> = ({ bounds }) => {
  const map = useMap();

  React.useEffect(() => {
    const t1 = window.setTimeout(() => { map.invalidateSize(); }, 100);
    const t2 = window.setTimeout(() => {
      map.invalidateSize();
      map.fitBounds(bounds ?? ilhaTerceiraBounds, { padding: [32, 32] });
    }, 300);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [map, bounds]);

  return null;
};

const provasPorDia: Record<number, ProvaInfo> = {
  22: {
    dia: 22,
    nome: "Rally Terceira — Especial Ilha",
    percurso: "Lajes → Serreta",
    localInicio: "Lajes",
    localFim: "Serreta",
    hora: "09:30",
    distancia: "42 km",
  },
  23: {
    dia: 23,
    nome: "Rally Terceira — Especial Norte",
    percurso: "Praia da Vitória → Biscoitos",
    localInicio: "Praia da Vitória",
    localFim: "Biscoitos",
    hora: "10:00",
    distancia: "28 km",
  },
};

const ProvaDia: React.FC = () => {
  const [dia, setDia]   = useState<string>("");
  const [mes, setMes]   = useState<string>(String(new Date().getMonth() + 1));
  const [ano, setAno]   = useState<string>(String(new Date().getFullYear()));
  const [diaSelecionado, setDiaSelecionado]   = useState<number | null>(null);
  const [mesSelecionado, setMesSelecionado]   = useState<number | null>(null);
  const [anoSelecionado, setAnoSelecionado]   = useState<number | null>(null);
  const readProvasFromStorage = React.useCallback((): MarcacaoProva[] => {
    const saved = localStorage.getItem(PROVAS_2026_KEY);
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item): item is MarcacaoProva =>
          Boolean(item && typeof item.id === "string" && typeof item.datetime === "string" && typeof item.localInicio === "string" && typeof item.localFim === "string")
      );
    } catch (error) {
      console.error("Erro ao ler provas guardadas:", error);
      return [];
    }
  }, []);

  const [provasGuardadas, setProvasGuardadas] = useState<MarcacaoProva[]>(() => readProvasFromStorage());

  React.useEffect(() => {
    const refreshFromStorage = () => setProvasGuardadas(readProvasFromStorage());
    window.addEventListener("storage", refreshFromStorage);
    return () => window.removeEventListener("storage", refreshFromStorage);
  }, [readProvasFromStorage]);

  const provaSelecionada = useMemo(() => {
    if (diaSelecionado === null) return null;

    const provasDia = provasGuardadas
      .filter((marcacao) => {
        const d = new Date(marcacao.datetime);
        if (d.getDate() !== diaSelecionado) return false;
        if (mesSelecionado !== null && d.getMonth() + 1 !== mesSelecionado) return false;
        if (anoSelecionado !== null && d.getFullYear() !== anoSelecionado) return false;
        return true;
      })
      .sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());

    if (provasDia.length > 0) {
      const primeira = provasDia[0];
      const hora = new Intl.DateTimeFormat("pt-PT", { hour: "2-digit", minute: "2-digit" }).format(new Date(primeira.datetime));
      return {
        dia: diaSelecionado,
        nome: `Prova marcada (${provasDia.length} no dia)`,
        percurso: `${primeira.localInicio} → ${primeira.localFim}`,
        localInicio: primeira.localInicio,
        localFim: primeira.localFim,
        hora,
      };
    }

    return provasPorDia[diaSelecionado] ?? null;
  }, [diaSelecionado, mesSelecionado, anoSelecionado, provasGuardadas]);

  const coordenadasPercurso = useMemo(() => {
    if (!provaSelecionada?.localInicio || !provaSelecionada?.localFim) return percursoDia22;
    const inicio = locaisTerceira[normalizarLocal(provaSelecionada.localInicio)];
    const fim = locaisTerceira[normalizarLocal(provaSelecionada.localFim)];
    if (!eCoordenadaValida(inicio) || !eCoordenadaValida(fim)) return percursoDia22;
    return criarPercursoCurvo(inicio, fim);
  }, [provaSelecionada]);

  const pontoInicio = coordenadasPercurso[0] ?? percursoDia22[0];
  const pontoFim = coordenadasPercurso[coordenadasPercurso.length - 1] ?? percursoDia22[percursoDia22.length - 1];

  const mostrarProva = () => {
    setProvasGuardadas(readProvasFromStorage());
    const numeroDia = Number(dia.trim());
    const numeroMes = Number(mes.trim());
    const numeroAno = Number(ano.trim());
    if (!Number.isNaN(numeroDia) && numeroDia >= 1 && numeroDia <= 31) {
      setDiaSelecionado(numeroDia);
      setMesSelecionado(!Number.isNaN(numeroMes) && numeroMes >= 1 && numeroMes <= 12 ? numeroMes : null);
      setAnoSelecionado(!Number.isNaN(numeroAno) && numeroAno > 2000 ? numeroAno : null);
    } else {
      setDiaSelecionado(null);
      setMesSelecionado(null);
      setAnoSelecionado(null);
    }
  };

  const diasDisponiveis = Object.keys(provasPorDia).map(Number);

  return (
    <IonPage style={{ "--background": DS.bg } as any}>
      <Toolbar title="Mapa da Prova" />
      <IonContent
        className="prova-dia-content"
        scrollY={false}
        style={{
          "--background": DS.bg,
          "--color": DS.text,
          "--overflow": "hidden",
        } as any}
      >
        <div className="prova-dia-layout">
        <div className="prova-dia-panel">
        {/* ── Header ─────────────────────────────────────────────────── */}
        <div style={{ padding: "16px 0 12px", textAlign: "center" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: `${DS.purple}18`, border: `1px solid ${DS.purple}30`,
            borderRadius: 20, padding: "6px 14px", marginBottom: 12,
          }}>
            <span style={{ fontSize: 16 }}>🗺️</span>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: DS.purple }}>
              Percurso
            </span>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: DS.text, margin: "0 0 4px" }}>Mapa da Prova</h1>
          <p style={{ fontSize: 13, color: DS.text3, margin: 0 }}>Ilha Terceira · Rally 2026</p>
        </div>

        {/* ── Quick-select dias ────────────────────────────────────── */}
        <div style={{ marginBottom: 20 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: DS.text3, margin: "0 0 10px" }}>
            Dias disponíveis
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {diasDisponiveis.map((d) => {
              const prova = provasPorDia[d];
              const selected = diaSelecionado === d;
              return (
                <button
                  key={d}
                  onClick={() => { setDiaSelecionado(d); setDia(String(d)); }}
                  style={{
                    flex: 1,
                    minWidth: 120,
                    padding: "14px 12px",
                    background: selected ? DS.purple : DS.surface,
                    border: `1px solid ${selected ? DS.purple : DS.border}`,
                    borderRadius: 14,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all .15s",
                  }}
                >
                  <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: selected ? "#fff" : DS.text3, margin: "0 0 3px" }}>
                    Dia {d}
                  </p>
                  <p style={{ fontSize: 13, fontWeight: 700, color: selected ? "#fff" : DS.text, margin: "0 0 2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {prova.nome.split("—")[1]?.trim() ?? prova.nome}
                  </p>
                  {prova.hora && (
                    <p style={{ fontSize: 11, color: selected ? "#ffffffaa" : DS.text3, margin: 0 }}>⏱ {prova.hora}</p>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Custom day/month/year input ───────────────────────────── */}
        <div style={{
          background: DS.surface,
          border: `1px solid ${DS.border}`,
          borderRadius: 16,
          padding: "14px 16px",
          marginBottom: 20,
        }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: DS.text3, margin: "0 0 10px" }}>
            Pesquisar data
          </p>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
            {/* Dia */}
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: DS.text3, margin: "0 0 5px" }}>Dia</p>
              <input
                type="number"
                placeholder="Ex.: 22"
                min={1} max={31}
                value={dia}
                onChange={(e) => setDia(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && mostrarProva()}
                style={{
                  width: "100%",
                  background: DS.surface2 as string,
                  border: `1px solid ${DS.border}`,
                  borderRadius: 10,
                  padding: "9px 10px",
                  outline: "none",
                  fontSize: 15,
                  fontWeight: 700,
                  color: DS.text as string,
                  boxSizing: "border-box",
                }}
              />
            </div>
            {/* Mês */}
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: DS.text3, margin: "0 0 5px" }}>Mês</p>
              <input
                type="number"
                placeholder="Ex.: 6"
                min={1} max={12}
                value={mes}
                onChange={(e) => setMes(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && mostrarProva()}
                style={{
                  width: "100%",
                  background: DS.surface2 as string,
                  border: `1px solid ${DS.border}`,
                  borderRadius: 10,
                  padding: "9px 10px",
                  outline: "none",
                  fontSize: 15,
                  fontWeight: 700,
                  color: DS.text as string,
                  boxSizing: "border-box",
                }}
              />
            </div>
            {/* Ano */}
            <div style={{ flex: 1.4 }}>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: DS.text3, margin: "0 0 5px" }}>Ano</p>
              <input
                type="number"
                placeholder="Ex.: 2026"
                min={2020}
                value={ano}
                onChange={(e) => setAno(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && mostrarProva()}
                style={{
                  width: "100%",
                  background: DS.surface2 as string,
                  border: `1px solid ${DS.border}`,
                  borderRadius: 10,
                  padding: "9px 10px",
                  outline: "none",
                  fontSize: 15,
                  fontWeight: 700,
                  color: DS.text as string,
                  boxSizing: "border-box",
                }}
              />
            </div>
            {/* Botão */}
            <button
              onClick={mostrarProva}
              style={{
                padding: "10px 16px",
                background: DS.purple,
                border: "none",
                borderRadius: 10,
                color: "#fff",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
                height: 40,
              }}
            >
              Ver
            </button>
          </div>
        </div>

        {/* ── Prova Info ───────────────────────────────────────────── */}
        {diaSelecionado !== null && (
          provaSelecionada ? (
            <div style={{
              background: DS.surface,
              border: `1px solid ${DS.border}`,
              borderRadius: 16,
              padding: "16px",
              marginBottom: 16,
            }}>
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: DS.purple, margin: "0 0 10px" }}>
                Prova selecionada
              </p>
              <p style={{ fontSize: 16, fontWeight: 800, color: DS.text, margin: "0 0 10px" }}>
                {provaSelecionada.nome}
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div style={{ background: `${DS.green}14`, border: `1px solid ${DS.green}30`, borderRadius: 12, padding: "10px 12px" }}>
                  <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: DS.green, margin: "0 0 3px" }}>Partida</p>
                  <p style={{ fontSize: 13, fontWeight: 700, color: DS.text, margin: 0 }}>
                    {provaSelecionada.localInicio || "Lajes"}
                  </p>
                </div>
                <div style={{ background: `${DS.red}14`, border: `1px solid ${DS.red}30`, borderRadius: 12, padding: "10px 12px" }}>
                  <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: DS.red, margin: "0 0 3px" }}>Chegada</p>
                  <p style={{ fontSize: 13, fontWeight: 700, color: DS.text, margin: 0 }}>
                    {provaSelecionada.localFim || "Serreta"}
                  </p>
                </div>
                {provaSelecionada.hora && (
                  <div style={{ background: `${DS.blue}14`, border: `1px solid ${DS.blue}30`, borderRadius: 12, padding: "10px 12px" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: DS.blue, margin: "0 0 3px" }}>Hora</p>
                    <p style={{ fontSize: 13, fontWeight: 700, color: DS.text, margin: 0 }}>{provaSelecionada.hora}</p>
                  </div>
                )}
                {(provaSelecionada as any).distancia && (
                  <div style={{ background: `${DS.purple}14`, border: `1px solid ${DS.purple}30`, borderRadius: 12, padding: "10px 12px" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: DS.purple, margin: "0 0 3px" }}>Distância</p>
                    <p style={{ fontSize: 13, fontWeight: 700, color: DS.text, margin: 0 }}>{(provaSelecionada as any).distancia}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{
              background: DS.surface,
              border: `1px solid ${DS.border}`,
              borderRadius: 16,
              padding: "16px",
              marginBottom: 16,
              textAlign: "center",
            }}>
              <p style={{ fontSize: 20, margin: "0 0 6px" }}>📭</p>
              <p style={{ fontSize: 14, fontWeight: 600, color: DS.text2, margin: 0 }}>
                Nenhuma prova registada para {diaSelecionado}/{mesSelecionado ?? "??"}/{anoSelecionado ?? "??"}
              </p>
            </div>
          )
        )}

        </div>{/* end prova-dia-panel */}

        {/* ── Map ─────────────────────────────────────────────────── */}
        <div className="terceira-map-wrapper">
          <MapContainer
            key={`${pontoInicio[0]},${pontoInicio[1]}-${pontoFim[0]},${pontoFim[1]}`}
            className="terceira-map"
            center={[38.742, -27.218]}
            zoom={11}
            scrollWheelZoom
            dragging
            zoomControl
            attributionControl
          >
            <AjustarMapaAoPercurso />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {/* Shadow */}
            <Polyline positions={coordenadasPercurso} pathOptions={{ color: "#000", weight: 8, opacity: 0.15 }} />
            {/* Main route */}
            <Polyline positions={coordenadasPercurso} pathOptions={{ color: DS.purple, weight: 5, opacity: 1 }} />
            <CircleMarker center={pontoInicio} radius={10} pathOptions={{ color: "#fff", weight: 3, fillColor: DS.green, fillOpacity: 1 }}>
              <Tooltip direction="top" offset={[0, -10]} opacity={1} permanent>
                <span style={{ fontWeight: 700 }}>🟢 {provaSelecionada?.localInicio || "Lajes"}</span>
              </Tooltip>
              <Popup>Partida: {provaSelecionada?.localInicio || "Lajes"}</Popup>
            </CircleMarker>
            <CircleMarker center={pontoFim} radius={10} pathOptions={{ color: "#fff", weight: 3, fillColor: DS.red, fillOpacity: 1 }}>
              <Tooltip direction="top" offset={[0, -10]} opacity={1} permanent>
                <span style={{ fontWeight: 700 }}>🔴 {provaSelecionada?.localFim || "Serreta"}</span>
              </Tooltip>
              <Popup>Chegada: {provaSelecionada?.localFim || "Serreta"}</Popup>
            </CircleMarker>
          </MapContainer>

          {/* Floating legend */}
          <div className="mapa-legend">
            <div className="mapa-legend-item">
              <div className="mapa-legend-dot" style={{ background: DS.green }} />
              <span>{provaSelecionada?.localInicio || "Lajes"}</span>
            </div>
            <div className="mapa-legend-item">
              <div className="mapa-legend-dot" style={{ background: DS.red }} />
              <span>{provaSelecionada?.localFim || "Serreta"}</span>
            </div>
          </div>
        </div>
        </div>{/* end prova-dia-layout */}
      </IonContent>
    </IonPage>
  );
};

export default ProvaDia;