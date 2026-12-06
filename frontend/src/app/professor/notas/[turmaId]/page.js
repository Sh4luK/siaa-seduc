"use client";

import { Fragment, useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import layoutStyles from "../../page.module.css";
import ProfessorShell from "../../components/ProfessorShell";
import styles from "./notasTurma.module.css";

const API_BASE = "/backend-api";


function paraNumero(valor) {
  return valor === "" || valor === null || valor === undefined ? null : Number(valor);
}

// Arredonda para 1 casa como o round() do Python no backend (empate vai para o par)
function arredondar(valor) {
  const escalado = Number((valor * 10).toFixed(6));
  const piso = Math.floor(escalado);
  const diferenca = escalado - piso;
  let inteiro;
  if (diferenca > 0.5) inteiro = piso + 1;
  else if (diferenca < 0.5) inteiro = piso;
  else inteiro = piso % 2 === 0 ? piso : piso + 1;
  return inteiro / 10;
}

function media(valores) {
  const validas = valores.filter((valor) => valor !== null);
  if (validas.length === 0) return null;
  return arredondar(validas.reduce((soma, nota) => soma + nota, 0) / validas.length);
}

// Mesmo cálculo de Nota.calcular() no backend, para o professor ver as
// médias atualizarem enquanto digita.
// MT: média das três notas (NM1 + NM2 + NM3)/3. 
// MTF: a RPT substitui a MT quando é maior que ela (MTF = maior entre MT e RPT).
// MA: média das MTFs. MAF = (MA × 6 + PF × 4) / 10.
function calcularMedias(notas) {
  const trimestres = [1, 2, 3].map((t) => {
    const nms = [1, 2, 3].map((n) => paraNumero(notas[`nm${n}_t${t}`]));
    const rpt = paraNumero(notas[`rpt_t${t}`]);
    const mt = media(nms);
    let mtf = mt;
    if (rpt !== null && mt !== null && rpt > mt) {
      mtf = rpt;
    }
    return { mt, mtf };
  });

  const ma = media(trimestres.map((t) => t.mtf));
  const pf = paraNumero(notas.pf);
  let maf = null;
  if (ma !== null) maf = pf === null ? ma : arredondar((ma * 6 + pf * 4) / 10);

  return { trimestres, ma, maf };
}

const RF_OPCOES = [
  ["CUR", "Cursando"], ["AP", "Aprovado"], ["RE", "Reprovado"],
  ["DE", "Desistente"], ["FA", "Falecido"], ["AB", "Abandono"],
  ["TR", "Transferido"], ["CA", "Cancelado"], ["TT", "Troca de Turma"],
  ["TO", "Transferido Outros"], ["PP", "Para Progressão"], ["ND", "Não Definido"],
];

function corDaNota(valor) {
  if (valor === "" || valor === null || valor === undefined) return "";
  const numero = Number(valor);
  if (Number.isNaN(numero)) return "";
  if (numero > 6) return styles.notaAlta;
  if (numero < 6) return styles.notaBaixa;
  return "";
}

export default function NotasTurmaPage() {
  const { turmaId } = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [autoSaving, setAutoSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [professorId, setProfessorId] = useState(null);
  const [nomeTurma, setNomeTurma] = useState("");
  const [disciplinasDisponiveis, setDisciplinasDisponiveis] = useState([]);
  const [disciplinaEscolhida, setDisciplinaEscolhida] = useState(null);
  const [carregandoNotas, setCarregandoNotas] = useState(false);
  const [alunos, setAlunos] = useState([]);
  const [erros, setErros] = useState([]);

  const saveTimeoutRef = useRef(null);

  useEffect(() => {
    async function init() {
      try {
        const authRes = await fetch(`${API_BASE}/api/teacher/auth`, { credentials: "include" });
        const authData = await authRes.json();
        if (!authData.return) {
          router.push("/professor/login");
          return;
        }
        const profId = authData.teacher.id;
        setProfessorId(profId);

        const discRes = await fetch(
          `${API_BASE}/api/teacher/turma/disciplinas?turma=${turmaId}&professor=${profId}`,
          { credentials: "include" }
        );
        if (!discRes.ok) throw new Error(`Falha ao buscar disciplinas (status ${discRes.status})`);
        const discData = await discRes.json();

        setNomeTurma(discData.nome_turma || "");
        setDisciplinasDisponiveis(discData.disciplinas || []);

        if (discData.disciplinas?.length === 1) {
          setDisciplinaEscolhida(discData.disciplinas[0]);
        }
      } catch (error) {
        setErros([`Erro ao carregar disciplinas da turma: ${error.message}`]);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [turmaId, router]);

  useEffect(() => {
    if (!disciplinaEscolhida || !professorId) return;

    async function carregarNotas() {
      setCarregandoNotas(true);
      setErros([]);

      try {
        const listaRes = await fetch(
          `${API_BASE}/api/teacher/notas/turma/get?turma=${disciplinaEscolhida.turma_id}&professor=${professorId}`,
          { credentials: "include" }
        );
        if (!listaRes.ok) throw new Error(`Falha ao buscar notas da turma (status ${listaRes.status})`);
        const listaData = await listaRes.json();

        setAlunos(listaData.alunos || []);
      } catch (error) {
        setErros([`Erro ao carregar notas: ${error.message}`]);
      } finally {
        setCarregandoNotas(false);
      }
    }

    carregarNotas();
  }, [disciplinaEscolhida, professorId]);

  const salvarNotas = useCallback(async () => {
    if (!disciplinaEscolhida || !professorId || alunos.length === 0) return;

    setAutoSaving(true);
    setSaveSuccess(false);
    setErros([]);

    const lancamentos = alunos.map((a) => ({
      aluno_id: a.aluno_id,
      notas: a.notas,
    }));

    try {
      const res = await fetch(`${API_BASE}/api/teacher/notas/turma/salvar`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          turma: disciplinaEscolhida.turma_id,
          professor: professorId,
          lancamentos,
        }),
      });

      if (!res.ok) {
        const corpoErro = await res.text();
        throw new Error(`Falha ao salvar (status ${res.status}) - ${corpoErro}`);
      }

      const data = await res.json();

      const todosErros = [
        ...(data.erros_gerais || []),
        ...data.resultado.flatMap((r) =>
          r.erros.length ? r.erros.map((e) => `${r.nome_completo}: ${e}`) : []
        ),
      ];

      if (todosErros.length) {
        setErros(todosErros);
      } else {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
      }

      setAlunos((prev) =>
        prev.map((a) => {
          const atualizado = data.resultado.find((r) => r.aluno_id === a.aluno_id);
          return atualizado ? { ...a, notas: { ...a.notas, ...atualizado.notas } } : a;
        })
      );
    } catch (error) {
      setErros([`Erro ao salvar notas da turma: ${error.message}`]);
    } finally {
      setAutoSaving(false);
    }
  }, [disciplinaEscolhida, professorId, alunos]);

  function handleChange(alunoId, campo, valor) {
    if (campo !== "tgf") {
      if (!(valor === "" || (/^\d{0,2}(\.\d{0,2})?$/.test(valor) && Number(valor) <= 10))) {
        return;
      }
    }

    setAlunos((prev) =>
      prev.map((a) => {
        if (a.aluno_id !== alunoId) return a;

        const novasNotas = { ...a.notas, [campo]: valor };
        const { maf } = calcularMedias(novasNotas);

        // RF é calculado automaticamente: AP se MAF >= 6, RE caso contrário
        if (maf !== null) {
          novasNotas.rf = maf >= 6 ? "AP" : "RE";
        } else {
          novasNotas.rf = "CUR";
        }

        return { ...a, notas: novasNotas };
      })
    );

    // Limpa timeout anterior e agenda novo salvamento automático
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      salvarNotas();
    }, 1500); // Salva após 1.5 segundos sem alterações
  }

  async function handleSalvarManual() {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    await salvarNotas();
  }

  // Limpa timeout ao desmontar
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  if (loading) {
    return (
      <div className={layoutStyles.page}>
        <p>Carregando...</p>
      </div>
    );
  }

  const totalAprovados = alunos.filter((a) => {
    const { maf } = calcularMedias(a.notas);
    return maf !== null && maf >= 6;
  }).length;
  const totalAbaixo = alunos.length - totalAprovados;

  return (
    <ProfessorShell titulo="Lançar notas">
        <main className={layoutStyles.main}>
          <div className={styles.wrapper}>
            <Link href={`/professor/turmas/${turmaId}`} className={styles.voltarLink}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 6l-6 6l6 6" />
              </svg>
              Voltar para a turma
            </Link>

            {!disciplinaEscolhida ? (
              <>
                <h1 className={styles.title}>Lançar notas — {nomeTurma}</h1>
                <p className={styles.subtitle}>Escolha a disciplina para lançar as notas.</p>

                {erros.length > 0 && (
                  <ul className={styles.listaErros}>
                    {erros.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                )}

                {disciplinasDisponiveis.length === 0 ? (
                  <p className={styles.subtitle}>Nenhuma disciplina encontrada para esta turma.</p>
                ) : (
                  <div className={styles.disciplinasEscolha}>
                    {disciplinasDisponiveis.map((d) => (
                      <button
                        key={d.turma_id}
                        className={styles.disciplinaBotao}
                        onClick={() => setDisciplinaEscolhida(d)}
                      >
                        {d.disciplina}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className={styles.hero}>
                  <div className={styles.heroInfo}>
                    <h1 className={styles.title}>{nomeTurma}</h1>
                    <span className={styles.heroChip}>{disciplinaEscolhida.disciplina}</span>
                  </div>

                  <div className={styles.heroActions}>
                    {disciplinasDisponiveis.length > 1 && (
                      <button
                        className={styles.trocarBotao}
                        onClick={() => {
                          setDisciplinaEscolhida(null);
                          setAlunos([]);
                          setErros([]);
                        }}
                      >
                        Trocar disciplina
                      </button>
                    )}
                    <button
                      onClick={handleSalvarManual}
                      disabled={autoSaving || alunos.length === 0}
                      className={styles.botaoSalvar}
                    >
                      {autoSaving ? "Salvando..." : saveSuccess ? "Salvo!" : "Salvar"}
                    </button>
                  </div>
                </div>

                {erros.length > 0 && (
                  <ul className={styles.listaErros}>
                    {erros.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                )}
                {saveSuccess && <p className={styles.mensagemSucesso}>Notas salvas automaticamente.</p>}

                {carregandoNotas ? (
                  <p className={styles.subtitle}>Carregando alunos...</p>
                ) : (
                  <>
                    <div className={styles.statsRow}>
                      <div className={styles.statCard}>
                        <span className={styles.statValor}>{alunos.length}</span>
                        <span className={styles.statLabel}>Aluno(s)</span>
                      </div>
                      <div className={`${styles.statCard} ${styles.statVerde}`}>
                        <span className={styles.statValor}>{totalAprovados}</span>
                        <span className={styles.statLabel}>Com média ≥ 6</span>
                      </div>
                      <div className={`${styles.statCard} ${styles.statVermelho}`}>
                        <span className={styles.statValor}>{totalAbaixo}</span>
                        <span className={styles.statLabel}>Com média &lt; 6</span>
                      </div>
                    </div>

                    {alunos.length === 0 ? (
                      <p className={styles.subtitle}>Nenhum aluno encontrado para esta turma.</p>
                    ) : (
                      <div className={styles.tabelaWrapper}>
                        <table className={styles.tabela}>
                          <thead>
                            <tr>
                              <th className={styles.stickyColNum} rowSpan={2}>Nº</th>
                              <th className={styles.stickyCol} rowSpan={2}>Aluno</th>
                              <th colSpan={6}>1º Trimestre</th>
                              <th colSpan={6}>2º Trimestre</th>
                              <th colSpan={6}>3º Trimestre</th>
                              <th rowSpan={2}>MA</th>
                              <th rowSpan={2}>PF</th>
                              <th rowSpan={2}>MAF</th>
                              <th rowSpan={2}>RCF</th>
                              <th rowSpan={2}>TGF</th>
                              <th rowSpan={2}>RF</th>
                            </tr>
                            <tr>
                              {[1, 2, 3].map((t) => (
                                <Fragment key={t}>
                                  <th>NM1</th><th>NM2</th><th>NM3</th>
                                  <th title="Média trimestral">MT</th>
                                  <th title="Recuperação paralela do trimestre">RPT</th>
                                  <th title="Média trimestral final (maior valor entre MT e RPT)">MTF</th>
                                </Fragment>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {alunos.map((aluno) => {
                              const medias = calcularMedias(aluno.notas);
                              return (
                              <tr key={aluno.aluno_id}>
                                <td className={styles.stickyColNum}>{aluno.posicao_ordem ?? "—"}</td>
                                <td className={styles.stickyCol} title={aluno.nome_completo}>
                                  {aluno.nome_completo}
                                </td>
                                {[1, 2, 3].map((trimestre) => {
                                  const { mt, mtf } = medias.trimestres[trimestre - 1];
                                  const campoRpt = `rpt_t${trimestre}`;
                                  return (
                                    <Fragment key={trimestre}>
                                      {[1, 2, 3].map((n) => `nm${n}_t${trimestre}`).map((campo) => (
                                        <td key={campo}>
                                          <input
                                            type="text"
                                            inputMode="decimal"
                                            className={`${styles.input} ${corDaNota(aluno.notas[campo])}`}
                                            value={aluno.notas[campo] ?? ""}
                                            onChange={(e) => handleChange(aluno.aluno_id, campo, e.target.value)}
                                          />
                                        </td>
                                      ))}
                                      <td>
                                        <span className={`${styles.calculadoBadge} ${corDaNota(mt)}`}>
                                          {mt ?? "—"}
                                        </span>
                                      </td>
                                      <td>
                                        <input
                                          type="text"
                                          inputMode="decimal"
                                          className={`${styles.input} ${corDaNota(aluno.notas[campoRpt])}`}
                                          value={aluno.notas[campoRpt] ?? ""}
                                          onChange={(e) => handleChange(aluno.aluno_id, campoRpt, e.target.value)}
                                        />
                                      </td>
                                      <td>
                                        <span className={`${styles.calculadoBadge} ${corDaNota(mtf)}`}>
                                          {mtf ?? "—"}
                                        </span>
                                      </td>
                                    </Fragment>
                                  );
                                })}
                                <td>
                                  <span className={`${styles.calculadoBadge} ${corDaNota(medias.ma)}`}>
                                    {medias.ma ?? "—"}
                                  </span>
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    className={`${styles.input} ${corDaNota(aluno.notas.pf)}`}
                                    value={aluno.notas.pf ?? ""}
                                    onChange={(e) => handleChange(aluno.aluno_id, "pf", e.target.value)}
                                  />
                                </td>
                                <td>
                                  <span className={`${styles.calculadoBadge} ${corDaNota(medias.maf)}`}>
                                    {medias.maf ?? "—"}
                                  </span>
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    className={`${styles.input} ${corDaNota(aluno.notas.rcf)}`}
                                    value={aluno.notas.rcf ?? ""}
                                    onChange={(e) => handleChange(aluno.aluno_id, "rcf", e.target.value)}
                                  />
                                </td>
                                <td>
                                  <span className={styles.calculadoBadge}>
                                    {aluno.notas.tgf ?? 0}
                                  </span>
                                </td>
                                <td>
                                  <span className={styles.calculadoBadge}>
                                    {aluno.notas.rf ?? "CUR"}
                                  </span>
                                </td>
                              </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <a
                      href={`${API_BASE}/api/teacher/notas/turma/${disciplinaEscolhida.turma_id}/ficha-pdf?professor=${professorId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.botaoBaixarFicha}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                        <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
                        <path d="M12 17v-6" />
                        <path d="M9.5 14.5l2.5 2.5l2.5 -2.5" />
                      </svg>
                      Baixar ficha de notas (PDF)
                    </a>
                  </>
                )}
              </>
            )}
          </div>
        </main>
    </ProfessorShell>
  );
}
