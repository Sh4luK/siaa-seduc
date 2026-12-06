"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import layoutStyles from "../page.module.css";
import styles from "./page.module.css";
import ResponsavelShell from "../components/ResponsavelShell";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const DIAS = ["SEG","TER","QUA","QUI","SEX"];
const DIAS_LABEL = { SEG: "Segunda", TER: "Terça", QUA: "Quarta", QUI: "Quinta", SEX: "Sexta" };


export default function HorarioAlunoResponsavelPage() {
  const router = useRouter();
  const params = useParams();
  const alunoId = params.alunoId;

  const [loading, setLoading] = useState(true);
  const [horarios, setHorarios] = useState([]);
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
        const res = await fetch(`${API_BASE}/api/responsavel/alunos/${alunoId}/horario`, { credentials: "include" });
        if (res.status === 403) throw new Error("Você não tem acesso aprovado a este aluno.");
        if (!res.ok) throw new Error(`Falha ao buscar horários (status ${res.status})`);
        const data = await res.json();
        setAluno(data.aluno);
        setHorarios(data.horarios || []);
      } catch (error) {
        setErro(error.message);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [router, alunoId]);

  if (loading) {
    return (
      <div className={layoutStyles.pageLoading}>
        <div className={layoutStyles.cardLoading}><p className={layoutStyles.subtituloLoading}>Carregando horários…</p></div>
      </div>
    );
  }

  const porDia = DIAS.reduce((acc, dia) => {
    acc[dia] = horarios.filter((h) => h.dia_semana === dia).sort((a, b) => (a.hora_inicio || "").localeCompare(b.hora_inicio || ""));
    return acc;
  }, {});

  return (
    <ResponsavelShell>


        {erro ? (
          <div className={layoutStyles.erro}>{erro}</div>
        ) : (
          <>
            <h1 className={layoutStyles.title}>Horários</h1>
            <p className={layoutStyles.subtitle}>{aluno?.nome_completo} · {aluno?.turma}</p>

            {horarios.length === 0 ? (
              <p className={styles.vazio}>Nenhum horário cadastrado para a turma.</p>
            ) : (
              <div className={styles.gradeSemana}>
                {DIAS.map((dia) => (
                  <div key={dia} className={styles.diaColuna}>
                    <div className={styles.diaHeader}>{DIAS_LABEL[dia]}</div>
                    {porDia[dia].length === 0 ? (
                      <p className={styles.diaVazio}>—</p>
                    ) : (
                      porDia[dia].map((h) => (
                        <div key={h.id} className={styles.aulaCard}>
                          <span className={styles.aulaHorario}>{h.hora_inicio} – {h.hora_fim}</span>
                          <span className={styles.aulaDisciplina}>{h.disciplina}</span>
                          {h.professor_nome && <span className={styles.aulaProfessor}>{h.professor_nome}</span>}
                        </div>
                      ))
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </ResponsavelShell>
  );
}