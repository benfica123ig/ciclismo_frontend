// Página de Notícias / Fórum (Tab3).
// Mostra uma lista de notícias sobre ciclismo com vista de detalhe expansível.
import React, { useState } from "react";
import { IonContent, IonPage } from "@ionic/react";
import { motion, AnimatePresence } from "framer-motion";
import Toolbar from "../components/Toolbar";

// Tokens de design globais
const DS = {
  bg: "var(--v-bg)",
  surface: "var(--v-surface)",
  surface2: "var(--v-surface-2)",
  border: "var(--v-border)",
  blue: "#3B82F6",
  text: "var(--v-text)",
  text2: "var(--v-text-2)",
  text3: "var(--v-text-3)",
};

const news = [
  {
    id: 1,
    title: "Novo Record de Velocidade em Ciclismo",
    subtitle: "Atleta quebra recorde em competição internacional",
    content: "Um ciclista profissional estabeleceu um novo record mundial de velocidade, completando o percurso em tempo recorde e surpreendendo todos os especialistas.",
    date: "2023-10-15",
    author: "João Silva",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    cover: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
    tag: "Record",
    tagColor: "#3B82F6",
  },
  {
    id: 2,
    title: "Torneio de Ciclismo Amador Anunciado",
    subtitle: "Evento reúne ciclistas de todo o país",
    content: "O torneio anual de ciclismo amador será realizado no próximo mês, com participantes de diversas regiões competindo por prémios e classificação.",
    date: "2023-10-10",
    author: "Maria Costa",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    cover: "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=600&q=80",
    tag: "Evento",
    tagColor: "#F97316",
  },
  {
    id: 3,
    title: "Dicas para Manutenção de Bicicletas",
    subtitle: "Como manter a tua bike em perfeitas condições",
    content: "Especialistas partilham dicas essenciais para a manutenção preventiva de bicicletas, aumentando a durabilidade e o desempenho.",
    date: "2023-10-05",
    author: "Carlos Mendes",
    avatar: "https://randomuser.me/api/portraits/men/65.jpg",
    cover: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=600&q=80",
    tag: "Guia",
    tagColor: "#22C55E",
  },
  {
    id: 4,
    title: "Nova Rota de Ciclismo nas Montanhas",
    subtitle: "Percurso desafiante inaugura temporada de trilhos",
    content: "Uma nova rota de ciclismo de montanha foi inaugurada, oferecendo 45 km de percurso com vistas deslumbrantes e diferentes níveis de dificuldade.",
    date: "2023-10-02",
    author: "Ana Ferreira",
    avatar: "https://randomuser.me/api/portraits/women/21.jpg",
    cover: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80",
    tag: "Trilho",
    tagColor: "#8B5CF6",
  },
  {
    id: 5,
    title: "Equipamento de Segurança Obrigatório em 2024",
    subtitle: "Novas regras entram em vigor para todos os participantes",
    content: "A federação de ciclismo anunciou novas regras de segurança obrigatórias para 2024, incluindo capacetes certificados e coletes refletores em provas noturnas.",
    date: "2023-09-28",
    author: "Rui Pereira",
    avatar: "https://randomuser.me/api/portraits/men/12.jpg",
    cover: "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=600&q=80",
    tag: "Regulamento",
    tagColor: "#EF4444",
  },
  {
    id: 6,
    title: "Ciclismo Juvenil em Ascensão",
    subtitle: "Número de jovens ciclistas cresce 40% este ano",
    content: "Os dados mais recentes mostram um crescimento expressivo na adesão de jovens ao ciclismo competitivo, reflexo dos programas de formação implementados pelas escolas.",
    date: "2023-09-22",
    author: "Sofia Lopes",
    avatar: "https://randomuser.me/api/portraits/women/56.jpg",
    cover: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
    tag: "Jovens",
    tagColor: "#22C55E",
  },
  {
    id: 7,
    title: "Patrocinadores Confirmam Apoio à Liga Nacional",
    subtitle: "Investimento recorde garante prémios históricos",
    content: "Vários patrocinadores confirmaram o seu apoio à liga nacional de ciclismo, com um investimento recorde que permitirá aumentar os prémios e melhorar as infraestruturas.",
    date: "2023-09-15",
    author: "Pedro Santos",
    avatar: "https://randomuser.me/api/portraits/men/47.jpg",
    cover: "https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=600&q=80",
    tag: "Liga",
    tagColor: "#F5B800",
  },
];

type NewsItem = typeof news[number];

const Tab3: React.FC = () => {
  const [selected, setSelected] = useState<NewsItem | null>(null);

  const open = (item: NewsItem) => setSelected(item);
  const close = () => setSelected(null);

  return (
    <IonPage style={{ "--background": DS.bg } as any}>
      <Toolbar title="Notícias" />
      <IonContent style={{ "--background": DS.bg, "--color": DS.text, "--padding-start": "16px", "--padding-end": "16px", "--padding-bottom": "80px" } as any}>

        {/* Header */}
        <div style={{ padding: "24px 0 20px" }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", color: DS.blue, margin: "0 0 6px" }}>
            Feed
          </p>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: DS.text, margin: 0, letterSpacing: "-0.5px" }}>
            Notícias
          </h1>
        </div>

        {/* Featured card (first item) */}
        {news.length > 0 && (
          <div
            onClick={() => open(news[0])}
            style={{ borderRadius: 18, overflow: "hidden", marginBottom: 16, border: `1px solid ${DS.border}`, cursor: "pointer" }}
          >
            <div style={{ position: "relative" }}>
              <img src={news[0].cover} alt={news[0].title} style={{ width: "100%", height: 200, objectFit: "cover", display: "block" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 60%)" }} />
              <div style={{ position: "absolute", top: 12, left: 12, background: news[0].tagColor, color: "#fff", fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", padding: "4px 10px", borderRadius: 6 }}>
                {news[0].tag}
              </div>
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px" }}>
                <h2 style={{ fontSize: 17, fontWeight: 800, color: "#fff", margin: "0 0 4px" }}>{news[0].title}</h2>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", margin: 0 }}>{news[0].subtitle}</p>
              </div>
            </div>
            <div style={{ background: DS.surface, padding: "12px 14px", display: "flex", alignItems: "center", gap: 10 }}>
              <img src={news[0].avatar} alt={news[0].author} style={{ width: 28, height: 28, borderRadius: "50%", objectFit: "cover" }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: DS.text2 }}>{news[0].author}</span>
              <span style={{ fontSize: 11, color: DS.text3, marginLeft: "auto" }}>{new Date(news[0].date).toLocaleDateString("pt-PT")}</span>
            </div>
          </div>
        )}

        {/* Rest of news */}
        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: DS.text3, marginBottom: 12 }}>
          Mais notícias
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {news.slice(1).map((item) => (
            <div
              key={item.id}
              onClick={() => open(item)}
              style={{ background: DS.surface, border: `1px solid ${DS.border}`, borderRadius: 14, overflow: "hidden", display: "flex", cursor: "pointer" }}
            >
              <img src={item.cover} alt={item.title} style={{ width: 90, height: 90, objectFit: "cover", flexShrink: 0 }} />
              <div style={{ padding: "12px 14px", flex: 1, minWidth: 0 }}>
                <div style={{ display: "inline-block", background: `${item.tagColor}18`, color: item.tagColor, fontSize: 9, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", padding: "3px 8px", borderRadius: 4, marginBottom: 6 }}>
                  {item.tag}
                </div>
                <p style={{ fontSize: 14, fontWeight: 700, color: DS.text, margin: "0 0 4px", lineHeight: 1.3 }}>{item.title}</p>
                <p style={{ fontSize: 11, color: DS.text3, margin: 0 }}>{new Date(item.date).toLocaleDateString("pt-PT")} · {item.author}</p>
              </div>
            </div>
          ))}
        </div>

      </IonContent>

      {/* ── Detail modal ── */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="detail-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: "fixed", inset: 0, zIndex: 9999,
              background: "rgba(0,0,0,0.72)",
              display: "flex", alignItems: "flex-end",
            }}
            onClick={close}
          >
            <motion.div
              key="detail-sheet"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxHeight: "90vh",
                background: DS.surface,
                borderRadius: "22px 22px 0 0",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Cover */}
              <div style={{ position: "relative", flexShrink: 0 }}>
                <img src={selected.cover} alt={selected.title} style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.80) 0%, transparent 55%)" }} />
                {/* Close button */}
                <button
                  onClick={close}
                  style={{
                    position: "absolute", top: 14, right: 14,
                    width: 34, height: 34, borderRadius: "50%",
                    background: "rgba(0,0,0,0.55)", border: "none",
                    color: "#fff", fontSize: 18, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    backdropFilter: "blur(6px)",
                  }}
                >✕</button>
                {/* Tag */}
                <div style={{ position: "absolute", top: 14, left: 14, background: selected.tagColor, color: "#fff", fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", padding: "4px 10px", borderRadius: 6 }}>
                  {selected.tag}
                </div>
                {/* Title over image */}
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px 18px" }}>
                  <h2 style={{ fontSize: 20, fontWeight: 900, color: "#fff", margin: "0 0 4px", lineHeight: 1.2 }}>{selected.title}</h2>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", margin: 0 }}>{selected.subtitle}</p>
                </div>
              </div>

              {/* Scrollable body */}
              <div style={{ overflowY: "auto", padding: "20px 18px 40px" }}>
                {/* Author row */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18, paddingBottom: 16, borderBottom: `1px solid ${DS.border}` }}>
                  <img src={selected.avatar} alt={selected.author} style={{ width: 38, height: 38, borderRadius: "50%", objectFit: "cover" }} />
                  <div>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: DS.text }}>{selected.author}</p>
                    <p style={{ margin: 0, fontSize: 11, color: DS.text3 }}>{new Date(selected.date).toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric" })}</p>
                  </div>
                </div>
                {/* Content */}
                <p style={{ fontSize: 15, lineHeight: 1.7, color: DS.text2, margin: 0 }}>{selected.content}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </IonPage>
  );
};

export default Tab3;
