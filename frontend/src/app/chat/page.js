"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import logo from "../../assets/logo.png";
import layoutStyles from "../aluno/page.module.css";
import AlunoShell from "../aluno/components/AlunoShell";
import styles from "./page.module.css";

const API_BASE = "/backend-api";
const INTERVALO_POLLING = 2000;

function formatarHora(iso) {
  try {
    return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

const LIMITE_ONLINE_MS = 15000; // visto nos últimos 15s = online

function formatarVistoPorUltimo(iso, agora = Date.now()) {
  if (!iso) return "Nunca acessou";
  const visto = new Date(iso);
  const diffMs = agora - visto.getTime();
  if (diffMs < LIMITE_ONLINE_MS) return "Online";
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Visto por último agora mesmo";
  if (diffMin < 60) return `Visto por último há ${diffMin} min`;
  const diffHoras = Math.floor(diffMin / 60);
  if (diffHoras < 24) return `Visto por último há ${diffHoras} h`;
  return `Visto por último em ${visto.toLocaleDateString("pt-BR")}`;
}

function iniciaisDe(nome) {
  if (!nome) return "?";
  return nome.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

export default function ChatPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(null);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [minhaTurma, setMinhaTurma] = useState("");
  const [meuId, setMeuId] = useState(null);

  const [mensagens, setMensagens] = useState([]);
  const [canal, setCanal] = useState("GERAL"); // "GERAL" | "TURMA"
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [colegas, setColegas] = useState([]);

  const fimRef = useRef(null);
  const containerRef = useRef(null);
  const ultimoIdRef = useRef(0);
  const pertoDoFimRef = useRef(true);

  const buscarMensagens = useCallback(async (afterId, canalAtual = "GERAL") => {
    const params = new URLSearchParams({ canal: canalAtual });
    if (afterId) params.set("after_id", String(afterId));
    const res = await fetch(`${API_BASE}/api/chat/mensagens?${params}`, { credentials: "include", cache: "no-store" });
    if (!res.ok) throw new Error(`Falha ao carregar mensagens (${res.status})`);
    const data = await res.json();
    return data.mensagens || [];
  }, []);

  const carregarMensagens = useCallback(async (canalNovo) => {
    const msgs = await buscarMensagens(0, canalNovo);
    ultimoIdRef.current = msgs.length ? msgs[msgs.length - 1].id : 0;
    setMensagens(msgs);
  }, [buscarMensagens]);

  useEffect(() => {
    let ativo = true;
    async function init() {
      try {
        const authRes = await fetch(`${API_BASE}/api/students/auth`, { credentials: "include" });
        const authData = await authRes.json();
        if (!authData.return) {
          router.push("/aluno/login");
          return;
        }
        if (!ativo) return;
        setAuthenticated(true);
        setNomeCompleto(authData.student?.nome_completo || "");
        setMinhaTurma(authData.student?.turma || "");
        setMeuId(authData.student?.id ?? null);
      } catch (e) {
        if (ativo) setErro(e.message);
      } finally {
        if (ativo) setLoading(false);
      }
    }
    init();
    return () => { ativo = false; };
  }, [router]);

  // troca de canal (e carga inicial): recarrega o histórico do canal escolhido
  useEffect(() => {
    if (!authenticated) return;
    const timer = setTimeout(() => carregarMensagens(canal).catch(() => {}), 0);
    return () => clearTimeout(timer);
  }, [canal, authenticated, carregarMensagens]);

  // polling a cada 2s para novas mensagens do canal ativo
  useEffect(() => {
    if (!authenticated) return;
    let timer;
    let cancelado = false;

    async function poll() {
      try {
        const novas = await buscarMensagens(ultimoIdRef.current, canal);
        if (cancelado || !novas.length) return;
        ultimoIdRef.current = novas[novas.length - 1].id;
        setMensagens((atual) => {
          const ids = new Set(atual.map((m) => m.id));
          const unicas = novas.filter((m) => !ids.has(m.id));
          return unicas.length ? [...atual, ...unicas] : atual;
        });
      } catch {
        // silencioso: tenta de novo no próximo ciclo
      } finally {
        if (!cancelado) timer = setTimeout(poll, INTERVALO_POLLING);
      }
    }

    timer = setTimeout(poll, INTERVALO_POLLING);
    return () => { cancelado = true; clearTimeout(timer); };
  }, [authenticated, canal, buscarMensagens]);

  // status dos colegas da turma: atualiza a cada 10s
  useEffect(() => {
    if (!authenticated) return;
    let cancelado = false;
    async function buscarColegas() {
      try {
        const res = await fetch(`${API_BASE}/api/chat/colegas`, { credentials: "include", cache: "no-store" });
        const data = await res.json();
        if (!cancelado && data.return) {
          const agora = Date.now();
          const lista = (data.colegas || [])
            .map((c) => ({
              ...c,
              online: !!c.ultimo_visto && agora - new Date(c.ultimo_visto).getTime() < LIMITE_ONLINE_MS,
              statusTexto: formatarVistoPorUltimo(c.ultimo_visto, agora),
            }))
            .sort((a, b) =>
              a.online === b.online
                ? a.nome_completo.localeCompare(b.nome_completo, "pt-BR")
                : a.online ? -1 : 1
            );
          setColegas(lista);
        }
      } catch {
        // silencioso
      }
    }
    buscarColegas();
    const timer = setInterval(buscarColegas, 10000);
    return () => { cancelado = true; clearInterval(timer); };
  }, [authenticated]);

  // autoscroll só se o usuário estiver perto do fim
  useEffect(() => {
    if (pertoDoFimRef.current) {
      fimRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [mensagens]);

  function handleScroll() {
    const el = containerRef.current;
    if (!el) return;
    pertoDoFimRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  }

  async function enviar(e) {
    e?.preventDefault();
    const conteudo = texto.trim();
    if (!conteudo || enviando) return;

    setEnviando(true);
    setErro("");
    try {
      const res = await fetch(`${API_BASE}/api/chat/enviar`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: conteudo, canal }),
      });
      const data = await res.json();
      if (!res.ok || data.return !== true) {
        throw new Error(data.detail || "Não foi possível enviar a mensagem.");
      }
      setMensagens((atual) => {
        if (atual.some((m) => m.id === data.mensagem.id)) return atual;
        ultimoIdRef.current = Math.max(ultimoIdRef.current, data.mensagem.id);
        return [...atual, data.mensagem];
      });
      setTexto("");
      pertoDoFimRef.current = true;
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  if (loading) {
    return (
      <div className={layoutStyles.page}>
        <div className={layoutStyles.loadingWrap}>
          <Image src={logo} alt="Logo do SIAA" className={layoutStyles.loadingLogo} priority />
          <div className={layoutStyles.loadingBar}>
            <span className={layoutStyles.loadingBarFill} />
          </div>
          <p className={layoutStyles.loadingText}>Carregando chat…</p>
        </div>
      </div>
    );
  }

  if (authenticated !== true) return null;

  return (
    <AlunoShell titulo="Chat entre turmas" nomeCompleto={nomeCompleto} turma={minhaTurma}>
      <main className={layoutStyles.main}>
        <h1 className={layoutStyles.greeting}>Chat entre turmas</h1>
        <p className={layoutStyles.subtitle}>
          Converse com alunos de todas as turmas. As mensagens chegam em tempo real.
        </p>

        <div className={styles.chatLayout}>
        <div className={styles.chatCard}>
          <div className={styles.filtros}>
            <button
              type="button"
              className={canal === "GERAL" ? styles.filtroAtivo : styles.filtro}
              onClick={() => setCanal("GERAL")}
            >
              Chat Geral
            </button>
            {minhaTurma && (
              <button
                type="button"
                className={canal === "TURMA" ? styles.filtroAtivo : styles.filtro}
                onClick={() => setCanal("TURMA")}
              >
                Minha turma
              </button>
            )}
          </div>

          <div className={styles.mensagens} ref={containerRef} onScroll={handleScroll}>
            {mensagens.length === 0 && (
              <p className={styles.vazio}>
                {canal === "GERAL"
                  ? "Nenhuma mensagem no chat geral ainda. Seja o primeiro a falar!"
                  : "Nenhuma mensagem na sua turma ainda. Seja o primeiro a falar!"}
              </p>
            )}
            {mensagens.map((m) => {
              if (m.canal === "EVENTO") {
                return (
                  <div key={m.id} className={styles.msgEvento}>
                    <strong>{m.aluno?.nome_completo || "Aluno"}</strong> {m.texto}
                    <span className={styles.msgHora}> · {formatarHora(m.criado_em)}</span>
                  </div>
                );
              }
              const minha = m.aluno?.id === meuId;
              return (
                <div key={m.id} className={minha ? styles.msgMinha : styles.msgOutra}>
                  <div className={styles.msgMeta}>
                    <span className={styles.msgAutor}>{m.aluno?.nome_completo || "Aluno"}</span>
                    {canal === "GERAL" && (
                      <span className={styles.msgTurma}>{m.aluno?.turma || ""}</span>
                    )}
                    <span className={styles.msgHora}>{formatarHora(m.criado_em)}</span>
                  </div>
                  <p className={styles.msgTexto}>{m.texto}</p>
                </div>
              );
            })}
            <div ref={fimRef} />
          </div>

          {erro && <p className={styles.erro} role="alert">{erro}</p>}

          <form className={styles.form} onSubmit={enviar}>
            <input
              type="text"
              className={styles.input}
              placeholder={canal === "GERAL" ? "Mensagem para o chat geral…" : "Mensagem para a sua turma…"}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={1000}
              disabled={enviando}
            />
            <button type="submit" className={styles.btnEnviar} disabled={enviando || !texto.trim()}>
              {enviando ? "Enviando…" : "Enviar"}
            </button>
          </form>
        </div>

        <aside className={styles.statusPanel}>
          <h2 className={styles.statusTitulo}>
            Status da turma{minhaTurma ? ` — ${minhaTurma}` : ""}
          </h2>
          {colegas.length === 0 ? (
            <p className={styles.statusVazio}>Nenhum colega encontrado.</p>
          ) : (
            <ul className={styles.statusLista}>
              {colegas.map((c, i) => (
                <li key={c.id} className={styles.statusItem}>
                  {(i === 0 || colegas[i - 1].online !== c.online) && (
                    <span className={styles.statusGrupo}>
                      {c.online ? "Online" : "Offline"}
                    </span>
                  )}
                  <span className={styles.statusAvatar}>{iniciaisDe(c.nome_completo)}</span>
                  <span className={styles.statusInfo}>
                    <span className={styles.statusNome}>
                      {c.nome_completo}
                      {c.id === meuId && <span className={styles.statusVoce}> (você)</span>}
                    </span>
                    <span
                      className={`${styles.statusDot} ${c.online ? styles.dotOnline : styles.dotOffline}`}
                      title={c.online ? "Online" : c.statusTexto}
                      aria-label={c.online ? "Online" : c.statusTexto}
                    />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
        </div>
      </main>
    </AlunoShell>
  );
}
