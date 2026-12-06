"use client";

import logo from "../../../assets/logo.png";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import layoutStyles from "../page.module.css";
import styles from "./page.module.css";
import ProfessorShell from "../components/ProfessorShell";

const API_BASE = "/backend-api";

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function hoje() {
  return new Date();
}

export default function CalendarioPage() {
  const [authenticated, setAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mesAtual, setMesAtual] = useState(hoje().getMonth() + 1);
  const [anoAtual, setAnoAtual] = useState(hoje().getFullYear());
  const [eventos, setEventos] = useState([]);
  const [carregandoEventos, setCarregandoEventos] = useState(false);
  const [erros, setErros] = useState([]);
  const router = useRouter();

  useEffect(() => {
    async function init() {
      try {
        const authRes = await fetch(`${API_BASE}/api/teacher/auth`, { credentials: "include" });
        const authData = await authRes.json();

        if (!authData.return) {
          setAuthenticated(false);
          router.push("/professor/login");
          return;
        }
        setAuthenticated(true);
        setNomeCompleto(authData.teacher.nome_completo);
      } catch (error) {
        setErros([`Erro ao autenticar: ${error.message}`]);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [router]);

  useEffect(() => {
    if (!authenticated) return;

    async function carregarEventos() {
      setCarregandoEventos(true);
      setErros([]);

      try {
        const mesFormatado = String(mesAtual).padStart(2, "0");
        const url = `${API_BASE}/api/teacher/calendario/visualizar?mes=${mesFormatado}&ano=${anoAtual}`;
        const res = await fetch(url, { credentials: "include" });
        if (!res.ok) throw new Error(`Falha ao buscar eventos (status ${res.status})`);
        const data = await res.json();

        setEventos(data.eventos || []);
      } catch (error) {
        setErros([`Erro ao carregar eventos: ${error.message}`]);
      } finally {
        setCarregandoEventos(false);
      }
    }

    carregarEventos();
  }, [authenticated, mesAtual, anoAtual]);

  function mesAnterior() {
    if (mesAtual === 1) {
      setMesAtual(12);
      setAnoAtual((a) => a - 1);
    } else {
      setMesAtual((m) => m - 1);
    }
  }

  function proximoMes() {
    if (mesAtual === 12) {
      setMesAtual(1);
      setAnoAtual((a) => a + 1);
    } else {
      setMesAtual((m) => m + 1);
    }
  }

  const eventosPorDia = useMemo(() => {
    const mapa = {};
    for (const evento of eventos) {
      const dia = Number(evento.data.split("-")[2]);
      if (!mapa[dia]) mapa[dia] = [];
      mapa[dia].push(evento);
    }
    return mapa;
  }, [eventos]);

  const diasNoMes = new Date(anoAtual, mesAtual, 0).getDate();
  const primeiroDiaSemana = new Date(anoAtual, mesAtual - 1, 1).getDay();
  const celulasVazias = Array.from({ length: primeiroDiaSemana });
  const dias = Array.from({ length: diasNoMes }, (_, i) => i + 1);

  if (loading) {
    return (
      <div className={layoutStyles.page}>
        <div className={layoutStyles.loadingWrap}>
          <Image src={logo} alt="Logo do SIAA" className={layoutStyles.loadingLogo} priority />
          <div className={layoutStyles.loadingBar}>
            <span className={layoutStyles.loadingBarFill} />
          </div>
          <p className={layoutStyles.loadingText}>Carregando calendário…</p>
        </div>
      </div>
    );
  }

  if (authenticated !== true) return null;

  const firstName = nomeCompleto.split(" ")[0];

  return (
    <ProfessorShell titulo="Calendário Escolar">


          <main className={layoutStyles.main}>
            <div className={styles.headerRow}>
              <div>
                <h1 className={layoutStyles.greeting}>Calendário escolar</h1>
                <p className={layoutStyles.subtitle}>
                  Eventos e datas importantes, {firstName}.
                </p>
              </div>
            </div>

            {erros.length > 0 && (
              <ul className={styles.listaErros}>
                {erros.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            )}

            <div className={styles.navegacaoMes}>
              <button className={styles.navMesBotao} onClick={mesAnterior} aria-label="Mês anterior">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 6l-6 6l6 6" />
                </svg>
              </button>
              <span className={styles.mesLabel}>{MESES[mesAtual - 1]} de {anoAtual}</span>
              <button className={styles.navMesBotao} onClick={proximoMes} aria-label="Próximo mês">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 6l6 6l-6 6" />
                </svg>
              </button>
            </div>

            {carregandoEventos ? (
              <p className={styles.subtitle}>Carregando eventos...</p>
            ) : (
              <>
                <div className={styles.calendarioGrid}>
                  {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((dia) => (
                    <div key={dia} className={styles.diaSemanaLabel}>{dia}</div>
                  ))}

                  {celulasVazias.map((_, i) => (
                    <div key={`vazio-${i}`} className={styles.diaCelulaVazia} />
                  ))}

                  {dias.map((dia) => {
                    const eventosDoDia = eventosPorDia[dia] || [];
                    const isHoje =
                      dia === hoje().getDate() &&
                      mesAtual === hoje().getMonth() + 1 &&
                      anoAtual === hoje().getFullYear();

                    return (
                      <div
                        key={dia}
                        className={`${styles.diaCelula} ${isHoje ? styles.diaCelulaHoje : ""}`}
                      >
                        <span className={styles.diaNumero}>{dia}</span>
                        {eventosDoDia.map((evento) => (
                          <div
                            key={evento.id}
                            className={`${styles.eventoTag} ${evento.finalizado ? styles.eventoTagFinalizado : ""}`}
                            title={evento.titulo}
                          >
                            {evento.titulo}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>

                <div className={styles.listaEventosSection}>
                  <h2 className={styles.listaEventosTitulo}>Eventos do mês</h2>

                  {eventos.length === 0 ? (
                    <p className={styles.vazio}>Nenhum evento cadastrado para este mês.</p>
                  ) : (
                    <ul className={styles.eventosList}>
                      {eventos
                        .slice()
                        .sort((a, b) => a.data.localeCompare(b.data))
                        .map((evento) => (
                          <li
                            key={evento.id}
                            className={`${styles.eventoCard} ${evento.finalizado ? styles.eventoCardFinalizado : ""}`}
                          >
                            <div className={styles.eventoCardData}>
                              {evento.data.split("-")[2]}
                              <span>{MESES[Number(evento.data.split("-")[1]) - 1].slice(0, 3)}</span>
                            </div>
                            <div className={styles.eventoCardInfo}>
                              <div className={styles.eventoCardTopo}>
                                <p className={styles.eventoCardTitulo}>{evento.titulo}</p>
                                {evento.finalizado && (
                                  <span className={styles.finalizadoBadge}>Finalizado</span>
                                )}
                              </div>

                              <div className={styles.eventoCardBadges}>
                                {evento.nome_turma ? (
                                  <span className={styles.eventoCardBadgeEspecifico}>
                                    {evento.nome_turma}
                                  </span>
                                ) : (
                                  <span className={styles.eventoCardBadgeGeral}>Geral</span>
                                )}
                                {evento.criado_por && (
                                  <span className={styles.eventoCardOrigemBadge}>
                                    {evento.criado_por}
                                  </span>
                                )}
                              </div>

                              {evento.descricao && (
                                <p className={styles.eventoCardDescricao}>{evento.descricao}</p>
                              )}
                            </div>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </main>
    </ProfessorShell>
  );
}