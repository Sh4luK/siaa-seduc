
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import logo from "../../../assets/logo.png";
import layoutStyles from "../page.module.css";
import AlunoShell from "../components/AlunoShell";
import styles from "./page.module.css";

const API_BASE = "/backend-api";

function formatarData(iso) {
  return new Date(iso).toLocaleDateString("pt-BR");
}

const STATUS_LABEL = {
  PENDENTE: "Pendente",
  APROVADO: "Aprovado",
  RECUSADO: "Recusado",
};

export default function SolicitacoesAlunoPage() {
  const [authenticated, setAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [turma, setTurma] = useState("");

  const [solicitacoes, setSolicitacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [confirmandoId, setConfirmandoId] = useState(null);

  const [mostrarForm, setMostrarForm] = useState(false);
  const [nomeResp, setNomeResp] = useState("");
  const [parentesco, setParentesco] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [senhaResp, setSenhaResp] = useState("");
  const [enviando, setEnviando] = useState(false);

  const router = useRouter();

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const res = await fetch(`${API_BASE}/api/students/solicitacoes`, { credentials: "include" });
      if (!res.ok) throw new Error(`Falha ao buscar solicitações (status ${res.status})`);
      const data = await res.json();
      setSolicitacoes(data.solicitacoes || []);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    async function init() {
      try {
        const authRes = await fetch(`${API_BASE}/api/students/auth`, { credentials: "include" });
        const authData = await authRes.json();

        if (!authData.return) {
          router.push("/aluno/login");
          return;
        }
        setAuthenticated(true);
        setNomeCompleto(authData.student?.nome_completo || "");
        setTurma(authData.student?.turma || "");
        setLoading(false);
        await carregar();
      } catch (error) {
        setErro(`Erro ao carregar dados: ${error.message}`);
        setLoading(false);
      }
    }
    init();
  }, [router, carregar]);

  async function handleCriar(e) {
    e.preventDefault();
    setErro(null);

    if (!nomeResp.trim() || !parentesco.trim() || !senhaResp.trim()) {
      setErro("Preencha nome, parentesco e senha.");
      return;
    }

    setEnviando(true);
    try {
      const res = await fetch(`${API_BASE}/api/students/solicitacoes`, {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome_completo: nomeResp.trim(),
          parentesco: parentesco.trim(),
          cpf: cpf.trim(),
          telefone: telefone.trim(),
          senha: senhaResp.trim(),
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        throw new Error(d?.detail || "Não foi possível criar a solicitação.");
      }
      setNomeResp("");
      setParentesco("");
      setCpf("");
      setTelefone("");
      setSenhaResp("");
      setMostrarForm(false);
      await carregar();
    } catch (e2) {
      setErro(e2.message);
    } finally {
      setEnviando(false);
    }
  }

  async function responder(id, decisao) {
    setErro(null);
    try {
      const res = await fetch(`${API_BASE}/api/students/solicitacoes/${id}/responder`, {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decisao }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        throw new Error(d?.detail || "Não foi possível responder à solicitação.");
      }
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  async function excluir(id) {
    setErro(null);
    try {
      const res = await fetch(`${API_BASE}/api/students/solicitacoes/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Não foi possível remover.");
      setSolicitacoes((atual) => atual.filter((s) => s.id !== id));
    } catch (e) {
      setErro(e.message);
    } finally {
      setConfirmandoId(null);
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
          <p className={layoutStyles.loadingText}>Carregando…</p>
        </div>
      </div>
    );
  }

  if (authenticated !== true) return null;

  return (
    <AlunoShell titulo="Responsáveis" nomeCompleto={nomeCompleto} turma={turma}>

          <main className={layoutStyles.main}>
            <div className={styles.headerRow}>
              <div>
                <h1 className={layoutStyles.greeting}>Responsáveis</h1>
                <p className={layoutStyles.subtitle}>Gerencie quem tem acesso ao seu acompanhamento.</p>
              </div>
              <button className={styles.novoBotao} onClick={() => setMostrarForm((v) => !v)}>
                {mostrarForm ? "Cancelar" : "+ Adicionar responsável"}
              </button>
            </div>

            {erro && <div className={styles.erro}>{erro}</div>}

            {mostrarForm && (
              <form onSubmit={handleCriar} className={styles.form}>
                <div className={styles.linhaDupla}>
                  <div className={styles.campo}>
                    <label className={styles.label}>Nome completo</label>
                    <input className={styles.input} value={nomeResp} onChange={(e) => setNomeResp(e.target.value)} />
                  </div>
                  <div className={styles.campo}>
                    <label className={styles.label}>Parentesco</label>
                    <input
                      className={styles.input}
                      placeholder="Ex: Mãe, Pai, Avó..."
                      value={parentesco}
                      onChange={(e) => setParentesco(e.target.value)}
                    />
                  </div>
                </div>

                <div className={styles.linhaDupla}>
                  <div className={styles.campo}>
                    <label className={styles.label}>CPF (opcional)</label>
                    <input className={styles.input} value={cpf} onChange={(e) => setCpf(e.target.value)} />
                  </div>
                  <div className={styles.campo}>
                    <label className={styles.label}>Telefone (opcional)</label>
                    <input className={styles.input} value={telefone} onChange={(e) => setTelefone(e.target.value)} />
                  </div>
                </div>

                <div className={styles.campo}>
                  <label className={styles.label}>Senha de acesso do responsável</label>
                  <input
                    type="password"
                    className={styles.input}
                    value={senhaResp}
                    onChange={(e) => setSenhaResp(e.target.value)}
                  />
                  <span className={styles.dica}>
                    Essa senha será usada pelo responsável para acompanhar suas notas quando o acesso for aprovado.
                  </span>
                </div>

                <button type="submit" disabled={enviando} className={styles.enviarBtn}>
                  {enviando ? "Enviando..." : "Enviar solicitação"}
                </button>
              </form>
            )}

            {carregando ? (
              <p className={styles.subtitle}>Carregando...</p>
            ) : solicitacoes.length === 0 ? (
              <p className={styles.vazio}>Nenhum responsável cadastrado ainda.</p>
            ) : (
              <ul className={styles.lista}>
                {/* {solicitacoes.map((s) => (
                  <li key={s.id} className={styles.card}>
                    <div className={styles.cardInfo}>
                      <div className={styles.cardTopo}>
                        <p className={styles.cardNome}>{s.responsavel_nome}</p>
                        <span
                          className={
                            s.status === "APROVADO"
                              ? styles.badgeAprovado
                              : s.status === "RECUSADO"
                              ? styles.badgeRecusado
                              : styles.badgePendente
                          }
                        >
                          {STATUS_LABEL[s.status]}
                        </span>
                      </div>
                      <p className={styles.cardMeta}>
                        {s.parentesco}
                        {s.telefone ? ` · ${s.telefone}` : ""} · solicitado em {formatarData(s.data_solicitacao)}
                      </p>
                    </div>

                    {confirmandoId === s.id ? (
                      <div className={styles.confirmarExclusao}>
                        {s.status === "APROVADO" ? "Revogar acesso?" : "Cancelar?"}
                        <button onClick={() => excluir(s.id)}>Sim</button>
                        <button onClick={() => setConfirmandoId(null)}>Não</button>
                      </div>
                    ) : (
                      <button className={styles.excluirBotao} onClick={() => setConfirmandoId(s.id)}>
                        {s.status === "APROVADO" ? "Revogar" : "Cancelar"}
                      </button>
                    )}
                  </li>
                ))} */}
                {solicitacoes.map((s) => (
                  <li key={s.id} className={styles.card}>
                    <div className={styles.cardInfo}>
                      <div className={styles.cardTopo}>
                        <p className={styles.cardNome}>{s.responsavel_nome}</p>
                        <span
                          className={
                            s.status === "APROVADO"
                              ? styles.badgeAprovado
                              : s.status === "RECUSADO"
                                ? styles.badgeRecusado
                                : styles.badgePendente
                          }
                        >
                          {STATUS_LABEL[s.status]}
                        </span>
                      </div>
                      <p className={styles.cardMeta}>
                        {s.parentesco}
                        {s.telefone ? ` · ${s.telefone}` : ""} · solicitado em {formatarData(s.data_solicitacao)}
                        {s.origem === "RESPONSAVEL" && s.status === "PENDENTE" && (
                          <span className={styles.origemTag}> · solicitado por ele(a)</span>
                        )}
                      </p>
                    </div>

                    {s.origem === "RESPONSAVEL" && s.status === "PENDENTE" ? (
                      <div className={styles.acoesResposta}>
                        <button className={styles.aprovarBotao} onClick={() => responder(s.id, "APROVADO")}>
                          Aprovar
                        </button>
                        <button className={styles.recusarBotao} onClick={() => responder(s.id, "RECUSADO")}>
                          Recusar
                        </button>
                      </div>
                    ) : confirmandoId === s.id ? (
                      <div className={styles.confirmarExclusao}>
                        {s.status === "APROVADO" ? "Revogar acesso?" : "Cancelar?"}
                        <button onClick={() => excluir(s.id)}>Sim</button>
                        <button onClick={() => setConfirmandoId(null)}>Não</button>
                      </div>
                    ) : (
                      <button className={styles.excluirBotao} onClick={() => setConfirmandoId(s.id)}>
                        {s.status === "APROVADO" ? "Revogar" : "Cancelar"}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </main>
    </AlunoShell>
  );
}