"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import logo from "../../../../assets/logo.png";
import layoutStyles from "../../page.module.css";
import AlunoShell from "../../components/AlunoShell";
import styles from "./page.module.css";

const API_BASE = "/backend-api";

function formatarData(dataISO) {
  if (!dataISO) return "";
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

export default function RegistrosFrequenciaAlunoPage() {
  const [authenticated, setAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [turma, setTurma] = useState("");
  const [registros, setRegistros] = useState([]);
  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState(null);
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
        setLoading(false);

        const res = await fetch(`${API_BASE}/api/students/frequencia/registros`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error(`Falha ao buscar registros (status ${res.status})`);
        const data = await res.json();
        setRegistros(data.registros || []);
      } catch (error) {
        setErro(`Erro ao carregar registros: ${error.message}`);
        setLoading(false);
      }
    }

    init();
  }, [router]);

  const registrosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return registros;

    return registros.filter((r) => {
      const alvo = [r.nome_turma, r.disciplina, r.professor, formatarData(r.data)]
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

  return (
    <AlunoShell titulo="Registros de frequência" nomeCompleto={nomeCompleto} turma={turma}>
      <main className={layoutStyles.main}>
        <div className={styles.headerRow}>
          <div>
            <h1 className={layoutStyles.greeting}>Registros de frequência</h1>
            <p className={layoutStyles.subtitle}>
              Histórico de presenças e faltas registradas pelos professores.
            </p>
          </div>
          <Link href="/aluno/frequencia" className={styles.voltarBotao}>
            Ver calendário
          </Link>
        </div>

        <div className={styles.buscaWrapper}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
            <path d="M21 21l-6 -6" />
          </svg>
          <input
            type="text"
            placeholder="Buscar por turma, disciplina, professor ou data..."
            className={styles.buscaInput}
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {erro && <p className={styles.erro}>{erro}</p>}

        {registrosFiltrados.length === 0 ? (
          <p className={styles.vazio}>
            {busca
              ? "Nenhum registro encontrado para essa busca."
              : "Nenhum registro de frequência encontrado ainda."}
          </p>
        ) : (
          <ul className={styles.registrosList}>
            {registrosFiltrados.map((registro, i) => (
              <li key={`${registro.data}-${registro.disciplina}-${i}`} className={styles.registroCard}>
                <div className={styles.registroTopo}>
                  <span className={styles.registroData}>{formatarData(registro.data)}</span>
                  <span className={registro.presente ? styles.badgePresente : styles.badgeFalta}>
                    {registro.presente ? "Presente" : "Falta"}
                  </span>
                </div>

                <p className={styles.registroTurma}>{registro.nome_turma || "—"}</p>
                <p className={styles.registroDisciplina}>{registro.disciplina || "Disciplina"}</p>
                {registro.professor && (
                  <p className={styles.registroProfessor}>Prof(a). {registro.professor}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </AlunoShell>
  );
}
