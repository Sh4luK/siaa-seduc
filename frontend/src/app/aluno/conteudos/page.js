"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import logo from "../../../assets/logo.png";
import layoutStyles from "../page.module.css";
import AlunoShell from "../components/AlunoShell";
import styles from "./page.module.css";

const API_BASE = "/backend-api";

function formatarData(dataISO) {
  if (!dataISO) return "";
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

export default function ConteudosAlunoPage() {
  const [authenticated, setAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [turma, setTurma] = useState("");
  const [conteudos, setConteudos] = useState([]);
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

        const res = await fetch(`${API_BASE}/api/students/conteudos`, { credentials: "include" });
        if (!res.ok) throw new Error(`Falha ao buscar conteúdos (status ${res.status})`);
        const data = await res.json();
        setConteudos(data.conteudos || []);
      } catch (error) {
        setErros([`Erro ao carregar conteúdos: ${error.message}`]);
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
          <p className={layoutStyles.loadingText}>Carregando conteúdos…</p>
        </div>
      </div>
    );
  }

  if (authenticated !== true) return null;

  return (
    <AlunoShell titulo="Conteúdos" nomeCompleto={nomeCompleto} turma={turma}>

          <main className={layoutStyles.main}>
            <h1 className={layoutStyles.greeting}>Conteúdos</h1>
            <p className={layoutStyles.subtitle}>Materiais publicados pelos seus professores.</p>

            {erros.length > 0 && (
              <ul className={styles.listaErros}>
                {erros.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            )}

            {carregando ? (
              <p className={styles.subtitle}>Carregando...</p>
            ) : conteudos.length === 0 ? (
              <p className={styles.vazio}>Nenhum conteúdo publicado ainda.</p>
            ) : (
              <ul className={styles.lista}>
                {conteudos.map((c) => (
                  <li key={c.id} className={styles.card}>
                    <div className={styles.cardIcone}>
                      <i className="ti ti-book" aria-hidden="true" />
                    </div>
                    <div className={styles.cardInfo}>
                      <div className={styles.cardTopo}>
                        <p className={styles.cardTitulo}>{c.titulo}</p>
                        <span className={styles.cardData}>{formatarData(c.data)}</span>
                      </div>
                      {c.disciplina && <span className={styles.disciplinaBadge}>{c.disciplina}</span>}
                      {c.descricao && <p className={styles.cardDescricao}>{c.descricao}</p>}
                      {c.arquivo && (
                        <a href={c.arquivo} target="_blank" rel="noopener noreferrer" className={styles.arquivoLink}>
                          <i className="ti ti-paperclip" aria-hidden="true" /> Abrir arquivo
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </main>
    </AlunoShell>
  );
}