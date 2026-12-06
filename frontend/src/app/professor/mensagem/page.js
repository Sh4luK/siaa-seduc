"use client";

import logo from "../../../assets/logo.png";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import layoutStyles from "../page.module.css";
import styles from "./page.module.css";
import ProfessorShell from "../components/ProfessorShell";

const API_BASE = "/backend-api";

function formatarDataHora(iso) {
  const data = new Date(iso);
  const hoje = new Date();
  if (data.toDateString() === hoje.toDateString()) {
    return data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }
  return data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" });
}

export default function MensagensProfessorPage() {
  const [authenticated, setAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [aba, setAba] = useState("coordenacao"); // "coordenacao" | "responsaveis"
  const [conversasCoordenacao, setConversasCoordenacao] = useState([]);
  const [conversasResponsaveis, setConversasResponsaveis] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erros, setErros] = useState([]);
  const router = useRouter();

  const carregarTudo = useCallback(async () => {
    setCarregando(true);
    try {
      const [resCoord, resResp] = await Promise.all([
        fetch(`${API_BASE}/api/professor/mensagens`, { credentials: "include" }),
        fetch(`${API_BASE}/api/professor/mensagens/responsaveis`, { credentials: "include" }),
      ]);
      if (resCoord.ok) setConversasCoordenacao(await resCoord.json());
      if (resResp.ok) setConversasResponsaveis(await resResp.json());
    } catch (error) {
      setErros([`Erro ao carregar conversas: ${error.message}`]);
    } finally {
      setCarregando(false);
    }
  }, []);

  // mantenha carregarTudo como está

  const atualizarTudoSilenciosamente = useCallback(async () => {
    try {
      const [resCoord, resResp] = await Promise.all([
        fetch(`${API_BASE}/api/professor/mensagens`, { credentials: "include" }),
        fetch(`${API_BASE}/api/professor/mensagens/responsaveis`, { credentials: "include" }),
      ]);
      if (resCoord.ok) setConversasCoordenacao(await resCoord.json());
      if (resResp.ok) setConversasResponsaveis(await resResp.json());
    } catch {
      // falha silenciosa no polling
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    const intervalo = setInterval(atualizarTudoSilenciosamente, 6000);
    return () => clearInterval(intervalo);
  }, [loading, atualizarTudoSilenciosamente]);

  useEffect(() => {
    async function init() {
      try {
        const authRes = await fetch(`${API_BASE}/api/teacher/auth`, { credentials: "include" });
        const authData = await authRes.json();

        if (!authData.return) {
          router.push("/professor/login");
          return;
        }
        setAuthenticated(true);
        setNomeCompleto(authData.teacher.nome_completo);
        setLoading(false);
        carregarTudo();
      } catch (error) {
        setErros([`Erro ao carregar dados: ${error.message}`]);
        setLoading(false);
      }
    }
    init();
  }, [router, carregarTudo]);

  if (loading) {
    return (
      <div className={layoutStyles.page}>
        <div className={layoutStyles.loadingWrap}>
          <Image src={logo} alt="Logo do SIAA" className={layoutStyles.loadingLogo} priority />
          <div className={layoutStyles.loadingBar}><span className={layoutStyles.loadingBarFill} /></div>
          <p className={layoutStyles.loadingText}>Carregando mensagens…</p>
        </div>
      </div>
    );
  }

  if (authenticated !== true) return null;

  const firstName = nomeCompleto.split(" ")[0];
  const conversasAtivas = aba === "coordenacao" ? conversasCoordenacao : conversasResponsaveis;
  const basePath = aba === "coordenacao" ? "/professor/mensagem" : "/professor/mensagem/responsavel";

  return (
    <ProfessorShell titulo="Mensagens">


          <main className={layoutStyles.main}>
            <div className={styles.headerRow}>
              <div>
                <h1 className={layoutStyles.greeting}>Mensagens</h1>
                <p className={layoutStyles.subtitle}>Conversas com a organização e com responsáveis, {firstName}.</p>
              </div>
            </div>

            <div className={styles.abasRow}>
              <button
                className={aba === "coordenacao" ? styles.abaAtiva : styles.aba}
                onClick={() => setAba("coordenacao")}
              >
                Organização
                {conversasCoordenacao.some((c) => c.nao_lidas > 0) && <span className={styles.pontoNaoLido} />}
              </button>
              <button
                className={aba === "responsaveis" ? styles.abaAtiva : styles.aba}
                onClick={() => setAba("responsaveis")}
              >
                Responsáveis
                {conversasResponsaveis.some((c) => c.nao_lidas > 0) && <span className={styles.pontoNaoLido} />}
              </button>
            </div>

            {erros.length > 0 && (
              <ul className={styles.listaErros}>{erros.map((e, i) => <li key={i}>{e}</li>)}</ul>
            )}

            {carregando ? (
              <p className={styles.subtitle}>Carregando conversas...</p>
            ) : conversasAtivas.length === 0 ? (
              <p className={styles.vazio}>
                {aba === "coordenacao" ? "Nenhuma conversa com a organização até o momento." : "Nenhuma conversa com responsáveis até o momento."}
              </p>
            ) : (
              <ul className={styles.conversasList}>
                {conversasAtivas.map((c) => (
                  <li key={c.id}>
                    <Link href={`${basePath}/${c.id}`} className={styles.conversaCard}>
                      <div className={styles.conversaIcone}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M8 9h8" /><path d="M8 13h6" />
                          <path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3z" />
                        </svg>
                      </div>
                      <div className={styles.conversaInfo}>
                        <div className={styles.conversaTopo}>
                          <p className={styles.conversaTitulo}>
                            {aba === "coordenacao" ? "Organização" : c.responsavel_nome}
                          </p>
                          <span className={styles.conversaData}>{formatarDataHora(c.ultima_atualizacao)}</span>
                        </div>
                        {aba === "responsaveis" && (
                          <span className={styles.alunoTag}>Aluno: {c.aluno_nome}</span>
                        )}
                        <p className={styles.conversaPrevia}>{c.ultima_mensagem || "Sem mensagens ainda"}</p>
                      </div>
                      {c.nao_lidas > 0 && <span className={styles.badge}>{c.nao_lidas}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </main>
    </ProfessorShell>
  );
}