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

const DIAS = ["SEG", "TER", "QUA", "QUI", "SEX"];
const DIAS_LABEL = { SEG: "Segunda", TER: "Terça", QUA: "Quarta", QUI: "Quinta", SEX: "Sexta" };

export default function HorariosProfessorPage() {
  const [authenticated, setAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [horarios, setHorarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erros, setErros] = useState([]);
  const router = useRouter();

  useEffect(() => {
    async function init() {
      try {
        const authRes = await fetch(`${API_BASE}/api/teacher/auth`, { credentials: "include" });
        const authData = await authRes.json();

        if (!authData.return) {
          router.push("/professor/login");
          return;
        }
        setAuthenticated(true);
        setNomeCompleto(authData.teacher.nome_completo);

        const res = await fetch(`${API_BASE}/api/teacher/horarios`, { credentials: "include" });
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

  const firstName = nomeCompleto.split(" ")[0];

  const porDia = DIAS.reduce((acc, dia) => {
    acc[dia] = horarios
      .filter((h) => h.dia_semana === dia)
      .sort((a, b) => (a.hora_inicio || "").localeCompare(b.hora_inicio || ""));
    return acc;
  }, {});

  return (
    <ProfessorShell titulo="Horários">


          <main className={layoutStyles.main}>
            <h1 className={layoutStyles.greeting}>Horários</h1>
            <p className={layoutStyles.subtitle}>
              Grade de aulas das turmas em que você leciona, {firstName}.
            </p>

            {erros.length > 0 && (
              <ul className={styles.listaErros}>
                {erros.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            )}

            {carregando ? (
              <p className={styles.subtitle}>Carregando...</p>
            ) : horarios.length === 0 ? (
              <p className={styles.vazio}>Nenhum horário atribuído a você ainda.</p>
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
                          <span className={styles.aulaTurma}>{h.turma}</span>
                        </div>
                      ))
                    )}
                  </div>
                ))}
              </div>
            )}
          </main>
    </ProfessorShell>
  );
}