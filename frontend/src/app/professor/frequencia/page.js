"use client";

import logo from "../../../assets/logo.png"
import Image from "next/image"
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import layoutStyles from "../page.module.css"
import styles from "./page.module.css"
import ProfessorShell from "../components/ProfessorShell";

const API_BASE = "/backend-api";

export default function FrequenciaIndexPage() {
  const [authenticated, setAuthenticated] = useState(null)
  const [loading, setLoading] = useState(true);
  const [nomeCompleto, setNomeCompleto] = useState("")
  const [turmasAgrupadas, setTurmasAgrupadas] = useState([])
  const [erros, setErros] = useState([])
  const router = useRouter()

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

        const nome = authData.teacher.nome_completo;
        setNomeCompleto(nome);

        const turmasRes = await fetch(
          `${API_BASE}/api/teacher/search/turmas?nome_completo=${encodeURIComponent(nome)}`,
          { credentials: "include" }
        );
        if (!turmasRes.ok) throw new Error(`Falha ao buscar turmas (status ${turmasRes.status})`);
        const turmasData = await turmasRes.json();
        const turmas = turmasData.turmas || [];

        const grupos = {};
        for (const turma of turmas) {
          const chave = turma.turma;
          if (!grupos[chave]) {
            grupos[chave] = { nomeTurma: chave, opcoes: [] };
          }
          grupos[chave].opcoes.push(turma);
        }

        setTurmasAgrupadas(Object.values(grupos));
      } catch (error) {
        setErros([`Erro ao carregar turmas: ${error.message}`]);
      } finally {
        setLoading(false);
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
          <p className={layoutStyles.loadingText}>Carregando turmas…</p>
        </div>
      </div>
    );
  }

  if (authenticated !== true) return null;

  const firstName = nomeCompleto.split(" ")[0];

  return (
    <ProfessorShell titulo="Frequência">


          <main className={layoutStyles.main}>
            <div className={styles.headerRow}>
              <div>
                <h1 className={layoutStyles.greeting}>Frequência</h1>
                <p className={layoutStyles.subtitle}>
                  Olá, {firstName}. Escolha a turma e a disciplina para registrar a frequência.
                </p>
              </div>
              <Link href="/professor/frequencia/registros" className={styles.historicoBotao}>
                <i className="ti ti-history" aria-hidden="true" />
                Ver registros
              </Link>
            </div>

            {erros.length > 0 && (
              <ul className={styles.listaErros}>
                {erros.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            )}

            {turmasAgrupadas.length === 0 ? (
              <p className={styles.alunosEmpty}>Nenhuma turma encontrada para este professor.</p>
            ) : (
              <ul className={styles.turmasList}>
                {turmasAgrupadas.map((grupo) => (
                  <li key={grupo.nomeTurma} className={styles.turmaCard}>
                    <div className={styles.turmaCardHeader}>
                      <span className={styles.turmaIcon}>
                        <i className="ti ti-clipboard-check" aria-hidden="true" />
                      </span>
                      <span className={styles.turmaNome} title={grupo.nomeTurma}>
                        {grupo.nomeTurma}
                      </span>
                    </div>

                    <div className={styles.disciplinasChips}>
                      {grupo.opcoes.map((opcao) => (
                        <Link
                          key={opcao.id}
                          href={`/professor/frequencia/turma/${opcao.id}`}
                          className={styles.disciplinaChip}
                        >
                          {opcao.disciplina_lecionada}
                        </Link>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </main>
    </ProfessorShell>
  );
}