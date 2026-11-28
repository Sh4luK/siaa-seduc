"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import logo from "../../../assets/logo.png";
import layoutStyles from "../page.module.css";
import AlunoShell from "../components/AlunoShell";
import styles from "./page.module.css";

const API_BASE = "/backend-api";

const DIAS = ["SEG", "TER", "QUA", "QUI", "SEX"];
const DIAS_LABEL = { SEG: "Segunda", TER: "Terça", QUA: "Quarta", QUI: "Quinta", SEX: "Sexta" };

export default function HorariosAlunoPage() {
  const [authenticated, setAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [turma, setTurma] = useState("");
  const [horarios, setHorarios] = useState([]);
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

        const res = await fetch(`${API_BASE}/api/students/horarios`, { credentials: "include" });
        if (!res.ok) throw new Error(`Falha ao buscar horários (status ${res.status})`);
        const data = await res.json();
        setHorarios(data.horarios || []);
      } catch (error) {
        setErros([`Erro ao carregar horários: ${error.message}`]);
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
          <p className={layoutStyles.loadingText}>Carregando horários…</p>
        </div>
      </div>
    );
  }

  if (authenticated !== true) return null;

  const porDia = DIAS.reduce((acc, dia) => {
    acc[dia] = horarios
      .filter((h) => h.dia_semana === dia)
      .sort((a, b) => (a.hora_inicio || "").localeCompare(b.hora_inicio || ""));
    return acc;
  }, {});

  return (
    <AlunoShell titulo="Horários" nomeCompleto={nomeCompleto} turma={turma}>

          <main className={layoutStyles.main}>
            <h1 className={layoutStyles.greeting}>Horários</h1>
            <p className={layoutStyles.subtitle}>Grade de aulas da sua turma.</p>

            {erros.length > 0 && (
              <ul className={styles.listaErros}>
                {erros.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            )}

            {carregando ? (
              <p className={styles.subtitle}>Carregando...</p>
            ) : horarios.length === 0 ? (
              <p className={styles.vazio}>Nenhum horário cadastrado para sua turma.</p>
              // ) : (
              //   <div className={styles.gradeSemana}>
              //     {DIAS.map((dia) => (
              //       <div key={dia} className={styles.diaColuna}>
              //         <div className={styles.diaHeader}>{DIAS_LABEL[dia]}</div>
              //         {porDia[dia].length === 0 ? (
              //           <p className={styles.diaVazio}>—</p>
              //         ) : (
              //           porDia[dia].map((h) => (
              //             <div key={h.id} className={styles.aulaCard}>
              //               <span className={styles.aulaHorario}>{h.hora_inicio} – {h.hora_fim}</span>
              //               <span className={styles.aulaDisciplina}>{h.disciplina}</span>
              //               {h.professor_nome && (
              //                 <span className={styles.aulaProfessor}>{h.professor_nome}</span>
              //               )}
              //             </div>
              //           ))
              //         )}
              //       </div>
              //     ))}
              //   </div>
              // )}
            ) : (
              <>
                <div className={styles.gradeSemana}>
                  {DIAS.map((dia) => (
                    <div key={dia} className={styles.diaColuna}>
                      {/* ...conteúdo já existente... */}
                      <div className={styles.diaHeader}>{DIAS_LABEL[dia]}</div>
                      {porDia[dia].length === 0 ? (
                        <p className={styles.diaVazio}>—</p>
                      ) : (
                        porDia[dia].map((h) => (
                          <div key={h.id} className={styles.aulaCard}>
                            <span className={styles.aulaHorario}>{h.hora_inicio} – {h.hora_fim}</span>
                            <span className={styles.aulaDisciplina}>{h.disciplina}</span>
                            {h.professor_nome && (
                              <span className={styles.aulaProfessor}>{h.professor_nome}</span>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  ))}
                </div>

                <a
                  href={`${API_BASE}/api/students/horarios/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.botaoBaixarHorario}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                    <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
                    <path d="M12 17v-6" />
                    <path d="M9.5 14.5l2.5 2.5l2.5 -2.5" />
                  </svg>
                  Baixar horário (PDF)
                </a>
              </>
            )}
          </main>
    </AlunoShell>
  );
}