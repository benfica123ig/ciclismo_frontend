// Página do Mapa Interativo de Prova.
// Mostra as posições dos ciclistas em tempo real num mapa Leaflet usando dados da API.
import React, { useEffect, useMemo, useState } from "react";
import { IonContent, IonPage, IonSpinner } from "@ionic/react";
import {
  CircleMarker,
  MapContainer,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import { latLngBounds } from "leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import Toolbar from "../components/Toolbar";
import "./MapaInterativoProva.css";

type LatLngTuple = [number, number];

type MarcacaoProva = {
  id: string;
  datetime: string;
  localInicio: string;
  localFim: string;
};

type Piloto = {
  _id: string;
  nome: string;
  ilhanatal?: string;
  carro?: string;
};

type Equipa = {
  _id: string;
  nome: string;
};

type ProvaSelecionada = {
  dia: number;
  hora: string;
  localInicio: string;
  localFim: string;
};

const PROVAS_2026_KEY = "provas_2026_marcacoes";
const CORES_CICLISTAS = [
  "#ff4d4f",
  "#1e90ff",
  "#22c55e",
  "#f59e0b",
  "#a855f7",
  "#06b6d4",
  "#ef4444",
  "#0ea5e9",
  "#84cc16",
  "#e11d48",
];

const percursoFallback: LatLngTuple[] = [
  [38.7594, -27.1009],
  [38.7443, -27.125],
  [38.7245, -27.157],
  [38.7074, -27.184],
  [38.6955, -27.211],
  [38.6882, -27.238],
  [38.6932, -27.266],
  [38.7115, -27.286],
  [38.743, -27.296],
  [38.772, -27.305],
  [38.794, -27.3202],
];

// ─── Todas as freguesias da Ilha Terceira ─────────────────────────────────
// A função normalize() já converte qualquer variante de escrita
// (acentos, espaços, maiúsculas) para a chave normalizada abaixo.
// Exemplos: "São Sebastião", "sao sebastiao", "São Sebastião" → "saosebastiao"
const locaisTerceira: Record<string, LatLngTuple> = {

  // ── Município de Praia da Vitória ─────────────────────────────────────────
  // Santa Cruz / Praia da Vitória (sede)
  praiadavitoria:      [38.7278, -27.0662],
  santacruz:           [38.7278, -27.0662],

  // Agualva
  agualva:             [38.7367, -27.0708],

  // Biscoitos
  biscoitos:           [38.7920, -27.2513],

  // Fonte do Bastardo
  fontedebastardo:     [38.7236, -27.1153],

  // Fontinhas
  fontinhas:           [38.7281, -27.0817],

  // Lajes
  lajes:               [38.7594, -27.1009],

  // Porto Martins
  portomartins:        [38.7155, -27.0631],

  // Quatro Ribeiras
  quatroribeiras:      [38.7978, -27.1875],

  // Vila Nova
  vilanova:            [38.7656, -27.0981],

  // Base Aérea / Aeroporto (não é freguesia mas é referência)
  aeroporto:           [38.7618, -27.0908],
  baseaerea:           [38.7618, -27.0908],

  // ── Município de Angra do Heroísmo ────────────────────────────────────────

  // Angra do Heroísmo (sede)
  angra:               [38.6559, -27.2210],
  angradoheroismo:     [38.6559, -27.2210],

  // Altares
  altares:             [38.8028, -27.2588],

  // Cinco Ribeiras
  cincoribeiras:       [38.6614, -27.2978],

  // Doze Ribeiras
  dozeribeiras:        [38.6842, -27.3111],

  // Feteira
  feteira:             [38.6714, -27.1825],

  // Porto Judeu
  portojudeu:          [38.6617, -27.1500],

  // Posto Santo
  postosanto:          [38.6889, -27.2117],

  // Raminho
  raminho:             [38.7833, -27.2667],

  // Santa Bárbara
  santabarbara:        [38.7283, -27.2817],

  // São Bartolomeu de Regatos
  saobartolomeu:       [38.6358, -27.2889],
  saobartolomeuderegatos: [38.6358, -27.2889],

  // São Bento
  saobento:            [38.6806, -27.2294],

  // São Mateus da Calheta
  saomateus:           [38.6394, -27.2914],

  // São Pedro (Angra)
  saopedro:            [38.6508, -27.2325],

  // São Sebastião
  saosebastiao:        [38.6672, -27.1522],

  // Serreta
  serreta:             [38.7940, -27.3202],
  serrata:             [38.7940, -27.3202],

  // Terra Chã
  terracha:            [38.6383, -27.2139],

  // ── Aliases úteis ─────────────────────────────────────────────────────────
  porto:               [38.7155, -27.0631],  // → Porto Martins
  fonte:               [38.7236, -27.1153],  // → Fonte do Bastardo
  saobras:             [38.7167, -27.1167],  // não é freguesia oficial mas usado
  fajazinha:           [38.6842, -27.3111],  // zona de Doze Ribeiras
};

// Normaliza e remove acentos e espaços
const normalize = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");

const isValidCoord = (coord?: LatLngTuple): coord is LatLngTuple => {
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

const createRoute = (inicio: LatLngTuple, fim: LatLngTuple): LatLngTuple[] => {
  const midLat = (inicio[0] + fim[0]) / 2;
  const midLng = (inicio[1] + fim[1]) / 2;

  return [
    inicio,
    [inicio[0] * 0.7 + midLat * 0.3 + 0.01, inicio[1] * 0.7 + midLng * 0.3 - 0.01],
    [midLat + 0.015, midLng - 0.012],
    [fim[0] * 0.7 + midLat * 0.3 + 0.004, fim[1] * 0.7 + midLng * 0.3 - 0.005],
    fim,
  ];
};

const dist = (a: LatLngTuple, b: LatLngTuple): number => {
  const x = (b[1] - a[1]) * Math.cos(((a[0] + b[0]) / 2) * (Math.PI / 180));
  const y = b[0] - a[0];
  return Math.sqrt(x * x + y * y);
};

const pointAt = (route: LatLngTuple[], t: number): LatLngTuple => {
  if (route.length < 2) return route[0] ?? [38.742, -27.218];
  const clamped = Math.min(1, Math.max(0, t));

  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i < route.length - 1; i += 1) {
    const d = dist(route[i], route[i + 1]);
    lengths.push(d);
    total += d;
  }

  if (total <= 0) return route[0];

  let target = total * clamped;
  for (let i = 0; i < lengths.length; i += 1) {
    if (target <= lengths[i]) {
      const ratio = lengths[i] === 0 ? 0 : target / lengths[i];
      return [
        route[i][0] + (route[i + 1][0] - route[i][0]) * ratio,
        route[i][1] + (route[i + 1][1] - route[i][1]) * ratio,
      ];
    }
    target -= lengths[i];
  }

  return route[route.length - 1];
};

const segmentUntil = (route: LatLngTuple[], t: number): LatLngTuple[] => {
  if (route.length < 2) return route;
  const clamped = Math.min(1, Math.max(0, t));

  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i < route.length - 1; i += 1) {
    const d = dist(route[i], route[i + 1]);
    lengths.push(d);
    total += d;
  }

  if (total <= 0) return [route[0]];

  let target = total * clamped;
  const out: LatLngTuple[] = [route[0]];

  for (let i = 0; i < lengths.length; i += 1) {
    const segLen = lengths[i];
    if (target > segLen) {
      out.push(route[i + 1]);
      target -= segLen;
    } else {
      const ratio = segLen === 0 ? 0 : target / segLen;
      out.push([
        route[i][0] + (route[i + 1][0] - route[i][0]) * ratio,
        route[i][1] + (route[i + 1][1] - route[i][1]) * ratio,
      ]);
      break;
    }
  }

  return out;
};

const FitRoute: React.FC<{ route: LatLngTuple[] }> = ({ route }) => {
  const map = useMap();

  useEffect(() => {
    if (route.length < 2) {
      return;
    }

    const timer = window.setTimeout(() => {
      map.invalidateSize();
      map.fitBounds(latLngBounds(route), { padding: [34, 34] });
    }, 150);

    return () => window.clearTimeout(timer);
  }, [map, route]);

  return null;
};

const readProvas = (): MarcacaoProva[] => {
  const saved = localStorage.getItem(PROVAS_2026_KEY);
  if (!saved) {
    return [];
  }

  try {
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item): item is MarcacaoProva =>
        Boolean(
          item &&
            typeof item.id === "string" &&
            typeof item.datetime === "string" &&
            typeof item.localInicio === "string" &&
            typeof item.localFim === "string"
        )
    );
  } catch {
    return [];
  }
};

const dayFromStoredDate = (value: string): number | null => {
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.getDate();
  }

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    return null;
  }

  const day = Number(match[3]);
  return Number.isFinite(day) ? day : null;
};

const matchesSelectedDate = (
  value: string,
  selectedDay: number,
  selectedMonth: number | null,
  selectedYear: number | null
): boolean => {
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    const dayOk = parsed.getDate() === selectedDay || parsed.getUTCDate() === selectedDay;
    if (!dayOk) return false;
    if (selectedMonth !== null && parsed.getMonth() + 1 !== selectedMonth) return false;
    if (selectedYear  !== null && parsed.getFullYear()      !== selectedYear)  return false;
    return true;
  }
  const fromString = dayFromStoredDate(value);
  return fromString === selectedDay;
};

const MapaInterativoProva: React.FC = () => {
  const [dia, setDia] = useState("");
  const [mes, setMes] = useState(String(new Date().getMonth() + 1));
  const [ano, setAno] = useState(String(new Date().getFullYear()));
  const [prova, setProva] = useState<ProvaSelecionada | null>(null);
  const [pilotos, setPilotos] = useState<Piloto[]>([]);
  const [equipas, setEquipas] = useState<Equipa[]>([]);
  const [loadingPilotos, setLoadingPilotos] = useState(true);
  const [progresso, setProgresso] = useState(0);
  const [aCorrer, setACorrer] = useState(false);
  const [vencedorId, setVencedorId] = useState<string | null>(null);
  const [sorteioFeito, setSorteioFeito] = useState(false);
  const [speedById, setSpeedById] = useState<Record<string, number>>({});
  const [pontosAtribuidos, setPontosAtribuidos] = useState(false);
  const [resultadosCorrida, setResultadosCorrida] = useState<{ id: string; nome: string; posicao: number; pontos: number; equipa?: string }[] | null>(null);

  useEffect(() => {
    let active = true;

    const fetchPilotos = async () => {
      setLoadingPilotos(true);
      const urls = [
        "http://localhost:8000/api/ciclistas",
        "http://localhost:8001/api/ciclistas",
      ];

      for (const url of urls) {
        try {
          const response = await axios.get<Piloto[]>(url);
          if (!active) {
            return;
          }
          setPilotos(Array.isArray(response.data) ? response.data : []);
          setLoadingPilotos(false);
          return;
        } catch {
          // tenta a próxima porta
        }
      }

      if (active) {
        setPilotos([]);
        setLoadingPilotos(false);
      }
    };

    const fetchEquipas = async () => {
      const urls = [
        "http://localhost:8000/api/equipas",
        "http://localhost:8001/api/equipas",
      ];
      for (const url of urls) {
        try {
          const response = await axios.get<Equipa[]>(url);
          if (active) setEquipas(Array.isArray(response.data) ? response.data : []);
          return;
        } catch { /* tenta a próxima porta */ }
      }
    };

    fetchPilotos();
    fetchEquipas();
    return () => {
      active = false;
    };
  }, []);

  const route = useMemo(() => {
    if (!prova) {
      return percursoFallback;
    }

    const inicio = locaisTerceira[normalize(prova.localInicio)];
    const fim = locaisTerceira[normalize(prova.localFim)];

    if (!isValidCoord(inicio) || !isValidCoord(fim)) {
      return percursoFallback;
    }

    return createRoute(inicio, fim);
  }, [prova]);

  const inicioPonto = route[0] ?? percursoFallback[0];
  const fimPonto = route[route.length - 1] ?? percursoFallback[percursoFallback.length - 1];

  useEffect(() => {
    if (!aCorrer) {
      return;
    }

    const timer = window.setInterval(() => {
      setProgresso((prev) => {
        const next = prev + 0.005;
        if (next >= 1) {
          window.clearInterval(timer);
          setACorrer(false);
          return 1;
        }
        return next;
      });
    }, 120);

    return () => window.clearInterval(timer);
  }, [aCorrer]);

  const pilotosCorrida = useMemo(() => {
    const base = pilotos.length > 0 ? pilotos : [{ _id: "demo", nome: "Ciclista Demo" }];

    return base.slice(0, 8).map((piloto, index) => {
      const speedFactor = speedById[piloto._id] ?? 0.9;
      const ownProgress = Math.min(1, progresso * speedFactor);
      const pos = pointAt(route, ownProgress);
      const trail = segmentUntil(route, ownProgress);
      return {
        ...piloto,
        color: CORES_CICLISTAS[index % CORES_CICLISTAS.length],
        pos,
        trail,
        ownProgress,
      };
    });
  }, [pilotos, progresso, route, speedById]);

  const POINTS_CICLISTAS_KEY = "classificacao_ciclistas_points";
  const POINTS_EQUIPAS_KEY   = "classificacao_equipas_points";

  // Atribui pontos automaticamente quando a corrida termina
  useEffect(() => {
    if (progresso < 1 || !sorteioFeito || pontosAtribuidos) return;

    const base = (pilotos.length > 0 ? pilotos : [{ _id: "demo", nome: "Ciclista Demo" }]).slice(0, 8);
    // Ordena por velocidade decrescente: o mais rápido chega primeiro
    const sorted = [...base].sort((a, b) => (speedById[b._id] ?? 0) - (speedById[a._id] ?? 0));

    const PONTOS_POSICAO = [3, 2, 1];

    // ── Pontos ciclistas ───────────────────────────────────────────────────
    const rawCic = localStorage.getItem(POINTS_CICLISTAS_KEY);
    const existingCic: Record<string, number> = rawCic ? JSON.parse(rawCic) : {};

    // ── Pontos equipas ─────────────────────────────────────────────────────
    const rawEq = localStorage.getItem(POINTS_EQUIPAS_KEY);
    const existingEq: Record<string, number> = rawEq ? JSON.parse(rawEq) : {};

    const res: { id: string; nome: string; posicao: number; pontos: number; equipa?: string }[] = [];

    sorted.forEach((piloto, index) => {
      const pts = PONTOS_POSICAO[index] ?? 0;
      if (pts > 0) {
        // Ciclista
        existingCic[piloto._id] = (existingCic[piloto._id] ?? 0) + pts;

        // Equipa: encontra pelo nome (campo carro do piloto)
        let equipaNome: string | undefined;
        if (piloto.carro) {
          const eq = equipas.find(
            (e) => e.nome.trim().toLowerCase() === piloto.carro!.trim().toLowerCase()
          );
          if (eq) {
            existingEq[eq._id] = (existingEq[eq._id] ?? 0) + pts;
            equipaNome = eq.nome;
          }
        }

        res.push({ id: piloto._id, nome: piloto.nome, posicao: index + 1, pontos: pts, equipa: equipaNome });
      }
    });

    localStorage.setItem(POINTS_CICLISTAS_KEY, JSON.stringify(existingCic));
    localStorage.setItem(POINTS_EQUIPAS_KEY,   JSON.stringify(existingEq));
    setResultadosCorrida(res);
    setPontosAtribuidos(true);
  }, [progresso, sorteioFeito, pontosAtribuidos, pilotos, speedById, equipas]);

  const iniciarCorrida = () => {
    if (!prova) {
      alert("Primeiro clica em 'Mostrar percurso' para carregar a prova do dia.");
      return;
    }

    const base = (pilotos.length > 0 ? pilotos : [{ _id: "demo", nome: "Ciclista Demo" }]).slice(0, 8);
    if (base.length === 0) {
      return;
    }

    const winnerIndex = Math.floor(Math.random() * base.length);
    const winner = base[winnerIndex];
    const nextSpeeds: Record<string, number> = {};

    base.forEach((piloto, index) => {
      if (index === winnerIndex) {
        nextSpeeds[piloto._id] = 1.14;
      } else {
        nextSpeeds[piloto._id] = 0.84 + Math.random() * 0.18;
      }
    });

    setVencedorId(winner._id);
    setSorteioFeito(true);
    setSpeedById(nextSpeeds);
    setProgresso(0);
    setACorrer(true);
    setPontosAtribuidos(false);
    setResultadosCorrida(null);
  };

  const procurarProva = () => {
    const numeroDia = Number(dia.trim());
    const numeroMes = Number(mes.trim());
    const numeroAno = Number(ano.trim());
    const mesFiltro = !Number.isNaN(numeroMes) && numeroMes >= 1 && numeroMes <= 12 ? numeroMes : null;
    const anoFiltro = !Number.isNaN(numeroAno) && numeroAno > 2000 ? numeroAno : null;

    if (Number.isNaN(numeroDia) || numeroDia <= 0) {
      alert("Indica um dia valido para procurar a prova.");
      setProva(null);
      setACorrer(false);
      setProgresso(0);
      setVencedorId(null);
      setSorteioFeito(false);
      setSpeedById({});
      return;
    }

    const provasDia = readProvas()
      .filter((m) => matchesSelectedDate(m.datetime, numeroDia, mesFiltro, anoFiltro))
      .sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());

    if (provasDia.length === 0) {
      alert(`Nao existe prova marcada para ${numeroDia}/${mesFiltro ?? "???"}/${anoFiltro ?? "???"}`);
      setProva(null);
      setACorrer(false);
      setProgresso(0);
      setVencedorId(null);
      setSorteioFeito(false);
      setSpeedById({});
      return;
    }

    const escolhida = provasDia[0];
    const date = new Date(escolhida.datetime);
    const hora = new Intl.DateTimeFormat("pt-PT", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);

    setProva({
      dia: numeroDia,
      hora,
      localInicio: escolhida.localInicio,
      localFim: escolhida.localFim,
    });
    setProgresso(0);
    setACorrer(false);
    setVencedorId(null);
    setSorteioFeito(false);
    setSpeedById({});
  };

  const vencedorNome = useMemo(() => {
    if (!vencedorId) {
      return null;
    }
    const winner = pilotosCorrida.find((p) => p._id === vencedorId);
    return winner?.nome ?? null;
  }, [pilotosCorrida, vencedorId]);

  return (
    <IonPage>
      <Toolbar title="Mapa Interativo da Prova" />
      <IonContent className="mapa-race-content" scrollY={false}>

        {/* ── Control panel ── */}
        <div className="mapa-race-panel">
          <div className="mapa-race-panel-header">
            <div className="mapa-race-panel-bar" />
            <p className="mapa-race-panel-title">Prova do Dia</p>
          </div>

          {/* Day / Month / Year input + search */}
          <div className="mapa-race-input-row" style={{ alignItems: "flex-end", gap: 6, marginBottom: 10 }}>
            <div style={{ flex: 1 }}>
              <span className="mapa-race-input-label">Dia</span>
              <input
                className="mapa-race-input"
                type="number"
                value={dia}
                placeholder="22"
                min={1} max={31}
                style={{ width: "100%", padding: "8px 8px", fontSize: 13 }}
                onChange={(e) => setDia(e.target.value)}
              />
            </div>
            <div style={{ flex: 1 }}>
              <span className="mapa-race-input-label">Mês</span>
              <input
                className="mapa-race-input"
                type="number"
                value={mes}
                placeholder="6"
                min={1} max={12}
                style={{ width: "100%", padding: "8px 8px", fontSize: 13 }}
                onChange={(e) => setMes(e.target.value)}
              />
            </div>
            <div style={{ flex: 1.5 }}>
              <span className="mapa-race-input-label">Ano</span>
              <input
                className="mapa-race-input"
                type="number"
                value={ano}
                placeholder="2026"
                min={2020}
                style={{ width: "100%", padding: "8px 8px", fontSize: 13 }}
                onChange={(e) => setAno(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="mapa-race-btn-search"
              style={{ marginTop: 18, padding: "9px 12px", fontSize: 12, flexShrink: 0 }}
              onClick={procurarProva}
            >
              Mostrar percurso
            </button>
          </div>

          {/* Action buttons */}
          <div className="mapa-race-controls">
            <button
              type="button"
              className="mapa-race-btn mapa-race-btn-start"
              onClick={iniciarCorrida}
            >
              ▶ Iniciar
            </button>
            <button
              type="button"
              className={`mapa-race-btn ${aCorrer ? "mapa-race-btn-pause" : ""}`}
              onClick={() => setACorrer((prev) => !prev)}
              disabled={!prova || !sorteioFeito || progresso >= 1}
            >
              {aCorrer ? "⏸ Pausar" : "▶ Continuar"}
            </button>
            <button
              type="button"
              className="mapa-race-btn mapa-race-btn-reset"
              onClick={() => {
                setProgresso(0);
                setACorrer(false);
                setSorteioFeito(false);
                setVencedorId(null);
                setPontosAtribuidos(false);
                setResultadosCorrida(null);
              }}
              disabled={!prova}
            >
              ↺ Reiniciar
            </button>
          </div>

          {/* Info strip */}
          <div style={{ display: "flex", gap: 10, marginTop: 10, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span className="mapa-race-info-label">Percurso</span>
              <p style={{ fontSize: 13, fontWeight: 700, color: "var(--v-text)", margin: "2px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {prova ? `${prova.localInicio} → ${prova.localFim} · ${prova.hora}` : "Seleciona um dia com prova marcada"}
              </p>
            </div>
            {vencedorNome && (
              <div style={{ flexShrink: 0, textAlign: "right" }}>
                <span className="mapa-race-info-label">Vencedor</span>
                <p style={{ fontSize: 13, fontWeight: 800, color: "#F59E0B", margin: "2px 0 0" }}>{vencedorNome}</p>
              </div>
            )}
          </div>
          {/* Progress bar */}
          <div style={{ marginTop: 8 }}>
            <div className="mapa-race-progress-track">
              <div className="mapa-race-progress-fill" style={{ width: `${Math.round(progresso * 100)}%` }} />
            </div>
            <p style={{ fontSize: 11, color: "var(--v-text-3)", margin: "4px 0 0", textAlign: "right" }}>{Math.round(progresso * 100)}%</p>
          </div>
        </div>

        {/* ── Map (fills remaining height, legend overlaid inside) ── */}
        <div className="mapa-race-wrapper">
          <MapContainer
            className="mapa-race-map"
            center={[38.742, -27.218]}
            zoom={11}
            scrollWheelZoom={true}
            dragging={true}
            zoomControl={true}
            attributionControl={true}
          >
            <FitRoute route={route} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Polyline positions={route} pathOptions={{ color: "#1a1a2e", weight: 10, opacity: 0.28 }} />
            <Polyline positions={route} pathOptions={{ color: "#F59E0B", weight: 4, opacity: 0.55, dashArray: "8 6" }} />

            <CircleMarker center={inicioPonto} radius={9} pathOptions={{ color: "#fff", weight: 2, fillColor: "#22C55E", fillOpacity: 1 }}>
              <Tooltip direction="top" offset={[0, -6]} opacity={1} permanent>
                {prova?.localInicio || "Início"}
              </Tooltip>
            </CircleMarker>

            <CircleMarker center={fimPonto} radius={9} pathOptions={{ color: "#fff", weight: 2, fillColor: "#EF4444", fillOpacity: 1 }}>
              <Tooltip direction="top" offset={[0, -6]} opacity={1} permanent>
                {prova?.localFim || "Fim"}
              </Tooltip>
            </CircleMarker>

            {pilotosCorrida.map((piloto) => (
              <React.Fragment key={piloto._id}>
                <Polyline
                  positions={piloto.trail}
                  pathOptions={{ color: piloto.color, weight: 3, opacity: 0.85 }}
                />
                <CircleMarker
                  center={piloto.pos}
                  radius={7}
                  pathOptions={{ color: "#fff", weight: 1.5, fillColor: piloto.color, fillOpacity: 1 }}
                >
                  <Tooltip direction="top" offset={[0, -12]} permanent className="mapa-race-rider-label">
                    {piloto.nome}
                  </Tooltip>
                </CircleMarker>
              </React.Fragment>
            ))}
          </MapContainer>

          {/* Legend overlaid on map */}
          <div className="mapa-race-legend">
            <p className="mapa-race-legend-header">Ciclistas</p>
            {loadingPilotos ? (
              <div className="mapa-race-loading">
                <IonSpinner name="dots" />
                <span>A carregar...</span>
              </div>
            ) : (
              pilotosCorrida.map((piloto) => (
                <div key={`legend-${piloto._id}`} className="mapa-race-legend-item">
                  <span className="mapa-race-legend-color" style={{ backgroundColor: piloto.color }} />
                  <span className="mapa-race-legend-name">{piloto.nome}</span>
                  <span className="mapa-race-legend-progress">{Math.round(piloto.ownProgress * 100)}%</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── Pódio / Resultados overlay ── */}
        {resultadosCorrida && (
          <div style={{
            position: "fixed", inset: 0, zIndex: 9999,
            background: "rgba(0,0,0,0.82)",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexDirection: "column", padding: 24,
          }}>
            <div style={{
              background: "#1a1a2e", borderRadius: 20, padding: "28px 32px",
              maxWidth: 380, width: "100%", boxShadow: "0 24px 64px rgba(0,0,0,0.7)",
              border: "1px solid #333",
            }}>
              <h2 style={{ textAlign: "center", color: "#F59E0B", margin: "0 0 6px", fontSize: 22, fontWeight: 800 }}>🏁 Corrida Terminada!</h2>
              <p style={{ textAlign: "center", color: "#aaa", margin: "0 0 24px", fontSize: 13 }}>Pontos atribuídos automaticamente</p>
              {resultadosCorrida.map((r) => {
                const medal = r.posicao === 1 ? "🥇" : r.posicao === 2 ? "🥈" : "🥉";
                const color = r.posicao === 1 ? "#FFD700" : r.posicao === 2 ? "#C0C0C0" : "#CD7F32";
                return (
                  <div key={r.id} style={{
                    display: "flex", alignItems: "center", gap: 14,
                    background: "#252540", borderRadius: 12, padding: "12px 16px",
                    marginBottom: 10, border: `1px solid ${color}44`,
                  }}>
                    <span style={{ fontSize: 26 }}>{medal}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ color: "#fff", fontWeight: 700, fontSize: 15, margin: 0 }}>{r.nome}</p>
                      {r.equipa && <p style={{ color: "#888", fontSize: 11, margin: "2px 0 0" }}>🏆 {r.equipa}</p>}
                    </div>
                    <span style={{ color, fontWeight: 800, fontSize: 16 }}>+{r.pontos} pts</span>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => setResultadosCorrida(null)}
                style={{
                  marginTop: 18, width: "100%", padding: "12px",
                  background: "#F59E0B", border: "none", borderRadius: 10,
                  color: "#000", fontWeight: 800, fontSize: 14, cursor: "pointer",
                }}
              >
                Fechar
              </button>
            </div>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default MapaInterativoProva;
