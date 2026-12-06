// /responsavel/[alunoId]/avaliacoes/page.js
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import layoutStyles from "../page.module.css";
import styles from "./page.module.css";
import ResponsavelShell from "../components/ResponsavelShell";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";


export default function AvaliacoesAlunoResponsavelPage() {
  const router = useRouter();
  const params = useParams();
  const alunoId = params.alunoId;

  const [loading, setLoading] = useState(true);
  const [avaliacoes, setAvaliacoes] = useState([]);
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
        const res = await fetch(`${API_BASE}/api/responsavel/alunos/${alunoId}/avaliacoes`, { credentials: "include" });
        if (res.status === 403) throw new Error("Você não tem acesso aprovado a este aluno.");
        if (!res.ok) throw new Error(`Falha ao buscar avaliações (status ${res.status})`);
        const data = await res.json();
        setAluno(data.aluno);
        setAvaliacoes(data.avaliacoes || []);
      } catch (error) {
        setErro(error.message);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [router, alunoId]);

  if (loading) {
    return <div className={layoutStyles.pageLoading}><div className={layoutStyles.cardLoading}><p className={layoutStyles.subtituloLoading}>Carregando…</p></div></div>;
  }

  return (
    <ResponsavelShell>


        {erro ? (
          <div className={layoutStyles.erro}>{erro}</div>
        ) : (
          <>
            <h1 className={layoutStyles.title}>Avaliações</h1>
            <p className={layoutStyles.subtitle}>{aluno?.nome_completo} · {aluno?.turma}</p>

            {avaliacoes.length === 0 ? (
              <p className={styles.vazio}>Nenhuma avaliação cadastrada para a turma.</p>
            ) : (
              <ul className={styles.lista}>
                {avaliacoes.map((a) => (
                  <li key={a.id} className={styles.card}>
                    <div className={styles.cardInfo}>
                      <p className={styles.cardTitulo}>{a.titulo}</p>
                      <span className={styles.disciplinaBadge}>{a.disciplina}</span>
                      <p className={styles.cardData}>{a.professor} · {a.data.split("-").reverse().join("/")}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </ResponsavelShell>
  );
}