"use client";

import logo from "../../../../assets/logo.png";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import layoutStyles from "../../page.module.css";
import styles from "./page.module.css";
import ProfessorShell from "../../components/ProfessorShell";

const API_BASE = "/backend-api";

function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

// Situação da frequência para o professor: editável só no dia da aula,
// depois apenas se a coordenação reabrir.
function SituacaoRegistro({ registro }) {
  let texto = "Prazo de alteração encerrado";
  let classe = styles.situacaoBloqueada;

  if (registro.pode_editar && registro.liberada_ate) {
    texto = "Reaberta pela coordenação";
    classe = styles.situacaoEditavel;
  } else if (registro.pode_editar) {
    texto = "Pode alterar até o fim do dia";
    classe = styles.situacaoEditavel;
  } else if (registro.confirmada) {
    texto = "Confirmada pela coordenação";
    classe = styles.situacaoConfirmada;
  }

  return <span className={`${styles.registroSituacao} ${classe}`}>{texto}</span>;
}

export default function RegistrosFrequenciaPage() {
  const [authenticated, setAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [registros, setRegistros] = useState([]);
  const [busca, setBusca] = useState("");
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

        const registrosRes = await fetch(
          `${API_BASE}/api/teacher/frequencia/registros?professor=${authData.teacher.id}`,
          { credentials: "include" }
        );
        if (!registrosRes.ok) throw new Error(`Falha ao buscar registros (status ${registrosRes.status})`);
        const registrosData = await registrosRes.json();

        setRegistros(registrosData.registros || []);
      } catch (error) {
        setErros([`Erro ao carregar registros: ${error.message}`]);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [router]);

  const registrosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return registros;

    return registros.filter((r) => {
      const alvo = [r.nome_turma, r.disciplina, r.assunto, r.estrategia_abordada, formatarData(r.data)]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return alvo.includes(termo);
    });
  }, [registros, busca]);

  if (loading) {
    return (
      <div className={layoutStyles.page}>
        <div className={layoutStyles.loadingWrap}>
          <Image src={logo} alt="Logo do SIAA" className={layoutStyles.loadingLogo} priority />
          <div className={layoutStyles.loadingBar}>
            <span className={layoutStyles.loadingBarFill} />
          </div>
          <p className={layoutStyles.loadingText}>Carregando registros…</p>
        </div>
      </div>
    );
  }

  if (authenticated !== true) return null;

  const firstName = nomeCompleto.split(" ")[0];

  return (
    <ProfessorShell titulo="Registros de frequência">


          <main className={layoutStyles.main}>
            <div className={styles.headerRow}>
              <div>
                <h1 className={layoutStyles.greeting}>Registros de frequência</h1>
                <p className={layoutStyles.subtitle}>
                  Histórico de aulas registradas por você, {firstName}.
                </p>
              </div>
              <Link href="/professor/frequencia" className={styles.novoBotao}>
                + Novo registro
              </Link>
            </div>

            <div className={styles.buscaWrapper}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
                <path d="M21 21l-6 -6" />
              </svg>
              <input
                type="text"
                placeholder="Buscar por turma, disciplina, conteúdo ou data..."
                className={styles.buscaInput}
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>

            {erros.length > 0 && (
              <ul className={styles.listaErros}>
                {erros.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            )}

            {registrosFiltrados.length === 0 ? (
              <p className={styles.vazio}>
                {busca
                  ? "Nenhum registro encontrado para essa busca."
                  : "Nenhum registro de frequência encontrado ainda."}
              </p>
            ) : (
              <ul className={styles.registrosList}>
                {registrosFiltrados.map((registro, i) => (
                  <li
                    key={`${registro.turma_id}-${registro.data}-${i}`}
                    className={styles.registroCard}
                  >
                    <Link
                      href={`/professor/frequencia/turma/${registro.turma_id}?data=${registro.data}`}
                      className={styles.registroLink}
                    >
                      <div className={styles.registroTopo}>
                        <span className={styles.registroData}>{formatarData(registro.data)}</span>
                        <span className={styles.registroFaltas}>
                          {registro.total_faltas > 0
                            ? `${registro.total_faltas} falta(s)`
                            : "Nenhuma falta"}
                        </span>
                      </div>

                      <p className={styles.registroTurma}>{registro.nome_turma}</p>
                      <p className={styles.registroDisciplina}>{registro.disciplina}</p>
                      <SituacaoRegistro registro={registro} />

                      {registro.assunto && (
                        <p className={styles.registroAssunto} title={registro.assunto}>
                          <strong>Conteúdo:</strong> {registro.assunto}
                        </p>
                      )}

                      {registro.estrategia_abordada && (
                        <p className={styles.registroAssunto} title={registro.estrategia_abordada}>
                          <strong>Estratégia:</strong> {registro.estrategia_abordada}
                        </p>
                      )}

                      <div className={styles.registroRodape}>
                        <span>{registro.total_presentes}/{registro.total_alunos} presentes</span>
                        <span className={styles.registroArrow} aria-hidden="true">→</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </main>
    </ProfessorShell>
  );
}