"use client";

import logo from "../../../assets/logo.png";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import layoutStyles from "../page.module.css";
import styles from "./page.module.css";
import ProfessorShell from "../components/ProfessorShell";

const API_BASE = "/backend-api";

function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

export default function ComunicadosPage() {
  const [authenticated, setAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [comunicados, setComunicados] = useState([]);
  const [carregando, setCarregando] = useState(true);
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

        const [coordenacaoRes, professorRes] = await Promise.all([
          fetch(`${API_BASE}/api/coordenacao/comunicados`, { credentials: "include" }),
          fetch(`${API_BASE}/api/teacher/comunicados?professor=${authData.teacher.id}`, { credentials: "include" }),
        ]);
        if (!coordenacaoRes.ok) {
          throw new Error(`Falha ao buscar comunicados da organização (status ${coordenacaoRes.status})`);
        }
        if (!professorRes.ok) {
          throw new Error(`Falha ao buscar seus comunicados (status ${professorRes.status})`);
        }
        const [coordenacaoData, professorData] = await Promise.all([
          coordenacaoRes.json(),
          professorRes.json(),
        ]);

        const apenasCoordenacao = (coordenacaoData.comunicados || []).filter(
          (c) => c.origem === "coordenacao"
        );
        const doProfessor = (professorData.comunicados || []).map((c) => ({
          ...c,
          origem: "professor",
        }));
        setComunicados(
          [...apenasCoordenacao, ...doProfessor].sort((a, b) => b.data.localeCompare(a.data))
        );
      } catch (error) {
        setErros([`Erro ao carregar dados: ${error.message}`]);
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
          <p className={layoutStyles.loadingText}>Carregando comunicados…</p>
        </div>
      </div>
    );
  }

  if (authenticated !== true) return null;

  const firstName = nomeCompleto.split(" ")[0];

  return (
    <ProfessorShell titulo="Comunicados">


          <main className={layoutStyles.main}>
            <div className={styles.headerRow}>
              <div>
                <h1 className={layoutStyles.greeting}>Comunicados</h1>
                <p className={layoutStyles.subtitle}>
                  Avisos da organização e comunicados enviados por você, {firstName}.
                </p>
              </div>
              <Link href="/professor/comunicados/novo" className={styles.novoBotao}>
                Novo comunicado
              </Link>
            </div>

            {erros.length > 0 && (
              <ul className={styles.listaErros}>
                {erros.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            )}

            {carregando ? (
              <p className={styles.subtitle}>Carregando comunicados...</p>
            ) : comunicados.length === 0 ? (
              <p className={styles.vazio}>Nenhum comunicado da organização até o momento.</p>
            ) : (
              <ul className={styles.comunicadosList}>
                {comunicados.map((c) => (
                  <li key={c.id} className={styles.comunicadoCard}>
                    <div className={styles.comunicadoIcone}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M8 9h8" />
                        <path d="M8 13h6" />
                        <path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3z" />
                      </svg>
                    </div>
                    <div className={styles.comunicadoInfo}>
                      <div className={styles.comunicadoTopo}>
                        <p className={styles.comunicadoTitulo}>{c.titulo}</p>
                        <span className={styles.comunicadoData}>{formatarData(c.data)}</span>
                      </div>
                      {c.nome_turma ? (
                        <span className={styles.comunicadoTurmaBadge}>{c.nome_turma}</span>
                      ) : (
                        <span className={styles.comunicadoGeralBadge}>Geral</span>
                      )}
                      {c.origem === "professor" && (
                        <span className={styles.comunicadoOrigem}>Enviado por você</span>
                      )}
                      <p className={styles.comunicadoMensagem}>{c.mensagem}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </main>
    </ProfessorShell>
  );
}