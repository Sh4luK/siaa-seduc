"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/logo.png";
import layoutStyles from "./page.module.css";
import styles from "./avaliacoes.module.css";
import ProfessorShell from "../components/ProfessorShell";

const API_BASE = "/backend-api";

export default function AvaliacoesPage() {
  const router = useRouter();

  const [authenticated, setAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [erros, setErros] = useState([]);

  useEffect(() => {
    async function init() {
      try {
        const [authRes, res] = await Promise.all([
          fetch(`${API_BASE}/api/teacher/auth`, { credentials: "include" }),
          fetch(`${API_BASE}/api/teacher/avaliacoes`, { credentials: "include" }),
        ]);
        const authData = await authRes.json();

        if (!authData.return) {
          setAuthenticated(false);
          router.push("/professor/login");
          return;
        }

        setAuthenticated(true);
        setNomeCompleto(authData.teacher?.nome_completo || "");

        if (!res.ok) {
          const corpoErro = await res.text();
          let msg = `Falha ao buscar avaliações (status ${res.status})`;
          try {
            const json = JSON.parse(corpoErro);
            if (json.message) msg = json.message;
          } catch { }
          throw new Error(msg);
        }

        const data = await res.json();
        setAvaliacoes(data.avaliacoes || []);
      } catch (error) {
        setAuthenticated(false);
        setErros([`Erro ao carregar avaliações: ${error.message}`]);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [router]);

  function emitirPdf(id) {
    window.open(`${API_BASE}/api/teacher/avaliacoes/${id}/pdf`, "_blank");
  }

  if (loading) {
    return (
      <div className={layoutStyles.page}>
        <div className={layoutStyles.loadingWrap}>
          <Image src={logo} alt="Logo do SIAA" className={layoutStyles.loadingLogo} priority />
          <div className={layoutStyles.loadingBar}>
            <span className={layoutStyles.loadingBarFill} />
          </div>
          <p className={layoutStyles.loadingText}>Verificando credenciais…</p>
        </div>
      </div>
    );
  }

  if (authenticated !== true) return null;

  const iniciais = nomeCompleto
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <ProfessorShell titulo="Avaliações">


          <main className={layoutStyles.main}>
            <div className={styles.headerRow}>
              <div>
                <h1 className={layoutStyles.greeting}>Avaliações</h1>
                <p className={layoutStyles.subtitle}>Gerencie as avaliações criadas por você.</p>
              </div>
              <Link href="/professor/avaliacoes/novo" className={styles.novoBotao}>
                + Nova avaliação
              </Link>
            </div>

            {erros.length > 0 && (
              <div className={layoutStyles.errorBox}>
                <span className={layoutStyles.errorIcon}>!</span>
                <span>{erros[0]}</span>
              </div>
            )}

            {avaliacoes.length === 0 ? (
              <p className={layoutStyles.vazio}>Nenhuma avaliação cadastrada ainda.</p>
            ) : (
              <div className={styles.grid}>
                {avaliacoes.map((a) => (
                  <div key={a.id} className={styles.card}>
                    <Link href={`/professor/avaliacoes/${a.id}`} className={styles.cardLink}>
                      <div className={styles.cardHeader}>
                        <h3 className={styles.cardTitulo}>{a.titulo}</h3>
                        <span className={styles.cardData}>
                          {String(a.data).slice(0, 10).split("-").reverse().join("/")}
                        </span>
                      </div>
                      <p className={styles.cardLinha}>
                        <strong>Disciplina:</strong> {a.disciplina}
                      </p>
                      <p className={styles.cardLinha}>
                        <strong>Turma:</strong> {a.turma}
                      </p>
                      <p className={styles.cardMeta}>{a.total_questoes} questões</p>
                    </Link>

                    <button className={styles.pdfBotao} onClick={() => emitirPdf(a.id)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                        <path d="M5 3h9l5 5v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z" />
                        <path d="M9 12h6" />
                        <path d="M9 16h6" />
                      </svg>
                      Emitir PDF
                    </button>
                  </div>
                ))}
              </div>
            )}
          </main>
    </ProfessorShell>
  );
}