"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import layoutStyles from "../page.module.css";
import styles from "./page.module.css";
import ResponsavelShell from "../components/ResponsavelShell";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function corDaNota(valor) {
  if (valor === "" || valor === null || valor === undefined) return "";
  const numero = Number(valor);
  if (Number.isNaN(numero)) return "";
  return numero < 6 ? styles.notaBaixa : styles.notaAlta;
}


export default function BoletimAlunoResponsavelPage() {
  const router = useRouter();
  const params = useParams();
  const alunoId = params.alunoId;

  const [loading, setLoading] = useState(true);
  const [boletim, setBoletim] = useState([]);
  const [aluno, setAluno] = useState(null);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    async function init() {
      try {
        const authRes = await fetch(`${API_BASE}/api/responsavel/auth`, { credentials: "include" });
        const authData = await authRes.json();
        if (!authData.return) {
          router.push("/responsavel/login");
          return;
        }

        const res = await fetch(`${API_BASE}/api/responsavel/alunos/${alunoId}/boletim`, { credentials: "include" });
        if (res.status === 403) throw new Error("Você não tem acesso aprovado a este aluno.");
        if (!res.ok) throw new Error(`Falha ao buscar boletim (status ${res.status})`);
        const data = await res.json();
        setAluno(data.aluno);
        setBoletim(data.boletim || []);
      } catch (error) {
        setErro(error.message);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [router, alunoId]);

  if (loading) {
    return (
      <div className={layoutStyles.pageLoading}>
        <div className={layoutStyles.cardLoading}>
          <p className={layoutStyles.subtituloLoading}>Carregando boletim…</p>
        </div>
      </div>
    );
  }

  return (
    <ResponsavelShell>


        {erro ? (
          <div className={layoutStyles.erro}>{erro}</div>
        ) : (
          <>
            <h1 className={layoutStyles.title}>Boletim</h1>
            <div className={styles.headerAluno}>
              <div className={styles.avatarIniciais}>
                {aluno?.nome_completo?.trim().charAt(0) || "?"}
              </div>
              <div className={styles.headerTextos}>
                <p className={styles.headerNome}>{aluno?.nome_completo}</p>
                <p className={styles.headerTurma}>{aluno?.turma}</p>
              </div>
            </div>


            {boletim.length === 0 ? (
              <p className={styles.vazio}>Nenhuma nota lançada ainda.</p>
            ) : (
              <>
                <div className={styles.tabelaWrapper}>
                  <table className={styles.tabela}>
                    {/* ...thead e tbody continuam iguais... */}
                    <thead>
                      <tr>
                        <th className={styles.stickyCol} rowSpan={2}>Disciplina</th>
                        <th colSpan={6}>1º Trimestre</th>
                        <th colSpan={6}>2º Trimestre</th>
                        <th colSpan={6}>3º Trimestre</th>
                        <th rowSpan={2}>MA</th>
                        <th rowSpan={2}>PF</th>
                        <th rowSpan={2}>MAF</th>
                        <th rowSpan={2}>RF</th>
                      </tr>
                      <tr>
                        <th>NM1</th><th>NM2</th><th>NM3</th><th>MT</th><th>RPT</th><th>MTF</th>
                        <th>NM1</th><th>NM2</th><th>NM3</th><th>MT</th><th>RPT</th><th>MTF</th>
                        <th>NM1</th><th>NM2</th><th>NM3</th><th>MT</th><th>RPT</th><th>MTF</th>
                      </tr>
                    </thead>
                    <tbody>
                      {boletim.map((n, i) => (
                        <tr key={i}>
                          <td className={styles.stickyCol}>{n.disciplina}</td>
                          <td className={corDaNota(n.nm1_t1)}>{n.nm1_t1 ?? "—"}</td>
                          <td className={corDaNota(n.nm2_t1)}>{n.nm2_t1 ?? "—"}</td>
                          <td className={corDaNota(n.nm3_t1)}>{n.nm3_t1 ?? "—"}</td>
                          <td className={corDaNota(n.mt_t1)}>{n.mt_t1 ?? "—"}</td>
                          <td className={corDaNota(n.rpt_t1)}>{n.rpt_t1 ?? "—"}</td>
                          <td className={corDaNota(n.mtf_t1)}>{n.mtf_t1 ?? "—"}</td>
                          <td className={corDaNota(n.nm1_t2)}>{n.nm1_t2 ?? "—"}</td>
                          <td className={corDaNota(n.nm2_t2)}>{n.nm2_t2 ?? "—"}</td>
                          <td className={corDaNota(n.nm3_t2)}>{n.nm3_t2 ?? "—"}</td>
                          <td className={corDaNota(n.mt_t2)}>{n.mt_t2 ?? "—"}</td>
                          <td className={corDaNota(n.rpt_t2)}>{n.rpt_t2 ?? "—"}</td>
                          <td className={corDaNota(n.mtf_t2)}>{n.mtf_t2 ?? "—"}</td>
                          <td className={corDaNota(n.nm1_t3)}>{n.nm1_t3 ?? "—"}</td>
                          <td className={corDaNota(n.nm2_t3)}>{n.nm2_t3 ?? "—"}</td>
                          <td className={corDaNota(n.nm3_t3)}>{n.nm3_t3 ?? "—"}</td>
                          <td className={corDaNota(n.mt_t3)}>{n.mt_t3 ?? "—"}</td>
                          <td className={corDaNota(n.rpt_t3)}>{n.rpt_t3 ?? "—"}</td>
                          <td className={corDaNota(n.mtf_t3)}>{n.mtf_t3 ?? "—"}</td>
                          <td><span className={`${styles.calculadoBadge} ${corDaNota(n.ma)}`}>{n.ma ?? "—"}</span></td>
                          <td className={corDaNota(n.pf)}>{n.pf ?? "—"}</td>
                          <td><span className={`${styles.calculadoBadge} ${corDaNota(n.maf)}`}>{n.maf ?? "—"}</span></td>
                          <td>{n.rf ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <a
                  href={`${API_BASE}/api/responsavel/alunos/${alunoId}/boletim/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.botaoEmitirBoletim}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                    <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
                    <path d="M12 17v-6" />
                    <path d="M9.5 14.5l2.5 2.5l2.5 -2.5" />
                  </svg>
                  Emitir boletim (PDF)
                </a>
              </>
            )}
            {/* {boletim.length === 0 ? (
              <p className={styles.vazio}>Nenhuma nota lançada ainda.</p>
            ) : (

              <div className={styles.tabelaWrapper}>
                <table className={styles.tabela}>
                  <thead>
                    <tr>
                      <th className={styles.stickyCol} rowSpan={2}>Disciplina</th>
                      <th colSpan={6}>1º Trimestre</th>
                      <th colSpan={6}>2º Trimestre</th>
                      <th colSpan={6}>3º Trimestre</th>
                      <th rowSpan={2}>MA</th>
                      <th rowSpan={2}>PF</th>
                      <th rowSpan={2}>MAF</th>
                      <th rowSpan={2}>RF</th>
                    </tr>
                    <tr>
                      <th>NM1</th><th>NM2</th><th>NM3</th><th>MT</th><th>RPT</th><th>MTF</th>
                      <th>NM1</th><th>NM2</th><th>NM3</th><th>MT</th><th>RPT</th><th>MTF</th>
                      <th>NM1</th><th>NM2</th><th>NM3</th><th>MT</th><th>RPT</th><th>MTF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boletim.map((n, i) => (
                      <tr key={i}>
                        <td className={styles.stickyCol}>{n.disciplina}</td>
                        <td className={corDaNota(n.nm1_t1)}>{n.nm1_t1 ?? "—"}</td>
                        <td className={corDaNota(n.nm2_t1)}>{n.nm2_t1 ?? "—"}</td>
                        <td className={corDaNota(n.nm3_t1)}>{n.nm3_t1 ?? "—"}</td>
                        <td className={corDaNota(n.mt_t1)}>{n.mt_t1 ?? "—"}</td>
                        <td className={corDaNota(n.rpt_t1)}>{n.rpt_t1 ?? "—"}</td>
                        <td className={corDaNota(n.mtf_t1)}>{n.mtf_t1 ?? "—"}</td>
                        <td className={corDaNota(n.nm1_t2)}>{n.nm1_t2 ?? "—"}</td>
                        <td className={corDaNota(n.nm2_t2)}>{n.nm2_t2 ?? "—"}</td>
                        <td className={corDaNota(n.nm3_t2)}>{n.nm3_t2 ?? "—"}</td>
                        <td className={corDaNota(n.mt_t2)}>{n.mt_t2 ?? "—"}</td>
                        <td className={corDaNota(n.rpt_t2)}>{n.rpt_t2 ?? "—"}</td>
                        <td className={corDaNota(n.mtf_t2)}>{n.mtf_t2 ?? "—"}</td>
                        <td className={corDaNota(n.nm1_t3)}>{n.nm1_t3 ?? "—"}</td>
                        <td className={corDaNota(n.nm2_t3)}>{n.nm2_t3 ?? "—"}</td>
                        <td className={corDaNota(n.nm3_t3)}>{n.nm3_t3 ?? "—"}</td>
                        <td className={corDaNota(n.mt_t3)}>{n.mt_t3 ?? "—"}</td>
                        <td className={corDaNota(n.rpt_t3)}>{n.rpt_t3 ?? "—"}</td>
                        <td className={corDaNota(n.mtf_t3)}>{n.mtf_t3 ?? "—"}</td>
                        <td><span className={`${styles.calculadoBadge} ${corDaNota(n.ma)}`}>{n.ma ?? "—"}</span></td>
                        <td className={corDaNota(n.pf)}>{n.pf ?? "—"}</td>
                        <td><span className={`${styles.calculadoBadge} ${corDaNota(n.maf)}`}>{n.maf ?? "—"}</span></td>
                        <td>{n.rf ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )} */}
          </>
        )}
    </ResponsavelShell>
  );
}