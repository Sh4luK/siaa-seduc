"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import logo from "../../../assets/logo.png";
import layoutStyles from "../page.module.css";
import AlunoShell from "../components/AlunoShell";
import styles from "./page.module.css";

const API_BASE = "/backend-api";

function corDaNota(valor) {
  if (valor === "" || valor === null || valor === undefined) return "";
  const numero = Number(valor);
  if (Number.isNaN(numero)) return "";
  return numero < 6 ? styles.notaBaixa : styles.notaAlta;
}

export default function BoletimAlunoPage() {
  const [authenticated, setAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [turma, setTurma] = useState("");
  const [boletim, setBoletim] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erros, setErros] = useState([]);
  const router = useRouter();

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

        const res = await fetch(`${API_BASE}/api/students/boletim`, { credentials: "include" });
        if (!res.ok) throw new Error(`Falha ao buscar boletim (status ${res.status})`);
        const data = await res.json();
        setBoletim(data.boletim || []);
      } catch (error) {
        setErros([`Erro ao carregar boletim: ${error.message}`]);
      } finally {
        setLoading(false);
        setCarregando(false);
      }
    }
    init();
  }, [router]);

  if (loading) {
    return (
      <div className={layoutStyles.page}>
        <div className={layoutStyles.loadingWrap}>
          <Image src={logo} alt="Logo do SIAA" className={layoutStyles.loadingLogo} priority />
          <div className={layoutStyles.loadingBar}>
            <span className={layoutStyles.loadingBarFill} />
          </div>
          <p className={layoutStyles.loadingText}>Carregando boletim…</p>
        </div>
      </div>
    );
  }

  if (authenticated !== true) return null;

  return (
    <AlunoShell titulo="Boletim" nomeCompleto={nomeCompleto} turma={turma}>

          <main className={layoutStyles.main}>
            <h1 className={layoutStyles.greeting}>Boletim</h1>
            <p className={layoutStyles.subtitle}>Suas notas por disciplina.</p>

            {erros.length > 0 && (
              <ul className={styles.listaErros}>
                {erros.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            )}

            {carregando ? (
              <p className={styles.subtitle}>Carregando...</p>
            ) : boletim.length === 0 ? (
              <p className={styles.vazio}>Nenhuma nota lançada ainda.</p>
            ) : (
              <>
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
                          <td>
                            <span className={`${styles.calculadoBadge} ${corDaNota(n.ma)}`}>{n.ma ?? "—"}</span>
                          </td>
                          <td className={corDaNota(n.pf)}>{n.pf ?? "—"}</td>
                          <td>
                            <span className={`${styles.calculadoBadge} ${corDaNota(n.maf)}`}>{n.maf ?? "—"}</span>
                          </td>
                          <td>{n.rf ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <a
                  href={`${API_BASE}/api/students/boletim/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.botaoBaixarBoletim}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                    <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
                    <path d="M12 17v-6" />
                    <path d="M9.5 14.5l2.5 2.5l2.5 -2.5" />
                  </svg>
                  Baixar boletim (PDF)
                </a>
              </>
            )}
          </main>
    </AlunoShell>
  );
}