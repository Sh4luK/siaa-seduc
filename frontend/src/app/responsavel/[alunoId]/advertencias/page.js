// /responsavel/[alunoId]/advertencias/page.js
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import layoutStyles from "../page.module.css";
import styles from "./page.module.css";
import ResponsavelShell from "../components/ResponsavelShell";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";


export default function AdvertenciasAlunoResponsavelPage() {
  const router = useRouter();
  const params = useParams();
  const alunoId = params.alunoId;

  const [loading, setLoading] = useState(true);
  const [advertencias, setAdvertencias] = useState([]);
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
        const res = await fetch(`${API_BASE}/api/responsavel/alunos/${alunoId}/advertencias`, { credentials: "include" });
        if (res.status === 403) throw new Error("Você não tem acesso aprovado a este aluno.");
        if (!res.ok) throw new Error(`Falha ao buscar advertências (status ${res.status})`);
        const data = await res.json();
        setAluno(data.aluno);
        setAdvertencias(data.advertencias || []);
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
            <h1 className={layoutStyles.title}>Advertências</h1>
            <p className={layoutStyles.subtitle}>{aluno?.nome_completo} · {aluno?.turma}</p>

            {advertencias.length === 0 ? (
              <p className={styles.vazio}>Nenhum registro encontrado.</p>
            ) : (
              <ul className={styles.lista}>
                {advertencias.map((a) => (
                  <li key={a.id} className={styles.card}>
                    <span className={styles.tipoBadge}>Advertência</span>
                    <div className={styles.cardInfo}>
                      <p className={styles.cardTitulo}>{a.titulo}</p>
                      <p className={styles.cardDescricao}>{a.descricao}</p>
                      <p className={styles.cardData}>{a.data.split("-").reverse().join("/")} · {a.emitido_por}</p>
                      {a.is_suspensao && (
                        <p className={styles.avisoSuspensao}>
                          Suspensão: {a.data_inicio_suspensao?.split("-").reverse().join("/")} a {a.data_termino_suspensao?.split("-").reverse().join("/")}
                        </p>
                      )}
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