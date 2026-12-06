"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import shared from "../../../page.module.css";
import styles from "./page.module.css";

const API_BASE = "/backend-api";

function formatarData(dataISO) {
  if (!dataISO) return "";
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

function textoEdicao(aula) {
  if (aula.liberada_ate) return "Edição reaberta para o professor até o fim do dia";
  if (aula.edicao_professor_aberta) return "Professor ainda pode alterar (dia da aula)";
  return "Prazo do professor encerrado";
}

export default function RegistroFrequenciaCoordenacaoPage() {
  const { turmaId, registroId } = useParams();
  const router = useRouter();

  const [carregando, setCarregando] = useState(true);
  const [aula, setAula] = useState(null);
  const [alunos, setAlunos] = useState([]);
  const [naoEncontrado, setNaoEncontrado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erros, setErros] = useState([]);

  useEffect(() => {
    async function init() {
      try {
        const authRes = await fetch(`${API_BASE}/api/coordenacao/auth`, { credentials: "include" });
        const authData = await authRes.json();
        if (!authData.return) {
          router.push("/coordenacao/login");
          return;
        }

        const res = await fetch(`${API_BASE}/api/coordenacao/frequencias/${registroId}`, {
          credentials: "include",
        });
        if (res.status === 404) {
          setNaoEncontrado(true);
          return;
        }
        if (!res.ok) throw new Error(`status ${res.status}`);

        const data = await res.json();
        if (String(data.aula.turma_id) !== String(turmaId)) {
          setNaoEncontrado(true);
          return;
        }

        setAula(data.aula);
        setAlunos(data.alunos || []);
      } catch (error) {
        setErros([`Erro ao carregar registro: ${error.message}`]);
      } finally {
        setCarregando(false);
      }
    }
    init();
  }, [turmaId, registroId, router]);

  async function executarAcao(acao, corpo) {
    setSalvando(true);
    setErros([]);
    try {
      const res = await fetch(`${API_BASE}/api/coordenacao/frequencias/${registroId}/${acao}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.detail || `status ${res.status}`);
      setAula(data.aula);
    } catch (error) {
      setErros([`Não foi possível atualizar o registro: ${error.message}`]);
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <div className={shared.page}>
        <div className={shared.wrapper}>
          <p className={shared.subtitle}>Carregando registro...</p>
        </div>
      </div>
    );
  }

  if (naoEncontrado || !aula) {
    return (
      <div className={shared.page}>
        <div className={shared.wrapper}>
          <Link href="/coordenacao/frequencias" className={shared.voltarLink}>
            ‹ Frequências
          </Link>
          <p className={shared.vazio}>Registro não encontrado.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={shared.page}>
      <div className={shared.wrapper}>
        <Link href="/coordenacao/frequencias" className={shared.voltarLink}>
          ‹ Frequências
        </Link>

        <div className={styles.headerRow}>
          <div>
            <div className={styles.tituloLinha}>
              <h1 className={shared.title}>{aula.nome_turma}</h1>
              <span className={`${shared.badge} ${aula.confirmada ? shared.badgeConfirmada : shared.badgePendente}`}>
                {aula.confirmada ? "Aula confirmada" : "A confirmar"}
              </span>
            </div>
            <p className={shared.subtitle}>
              {formatarData(aula.data)} · {aula.disciplina} · Professor(a): {aula.professor}
            </p>
          </div>
        </div>

        {erros.length > 0 && (
          <ul className={shared.listaErros}>
            {erros.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        )}

        <div className={shared.card}>
          <dl className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <dt>Data</dt>
              <dd>{formatarData(aula.data)}</dd>
            </div>
            <div className={styles.infoItem}>
              <dt>Turma</dt>
              <dd>{aula.nome_turma}</dd>
            </div>
            <div className={styles.infoItem}>
              <dt>Disciplina</dt>
              <dd>{aula.disciplina}</dd>
            </div>
            <div className={styles.infoItem}>
              <dt>Professor(a)</dt>
              <dd>{aula.professor}</dd>
            </div>
            <div className={styles.infoItem}>
              <dt>Presentes</dt>
              <dd>
                {aula.total_presentes}/{aula.total_alunos} ({aula.total_faltas} falta(s))
              </dd>
            </div>
            <div className={styles.infoItem}>
              <dt>Situação da edição</dt>
              <dd>{textoEdicao(aula)}</dd>
            </div>
            {aula.confirmada && aula.confirmada_por && (
              <div className={styles.infoItem}>
                <dt>Confirmada por</dt>
                <dd>
                  {aula.confirmada_por}
                  {aula.confirmada_em ? ` em ${formatarData(aula.confirmada_em.slice(0, 10))}` : ""}
                </dd>
              </div>
            )}
          </dl>

          {aula.conteudo_abordado && (
            <div className={styles.blocoTexto}>
              <h2 className={styles.blocoTitulo}>Conteúdo abordado</h2>
              <p className={styles.blocoTextoConteudo}>{aula.conteudo_abordado}</p>
            </div>
          )}

          {aula.estrategia_abordada && (
            <div className={styles.blocoTexto}>
              <h2 className={styles.blocoTitulo}>Estratégia abordada</h2>
              <p className={styles.blocoTextoConteudo}>{aula.estrategia_abordada}</p>
            </div>
          )}

          <div className={shared.acoes}>
            <button
              type="button"
              className={aula.confirmada ? shared.acaoSecundaria : shared.acaoPrimaria}
              disabled={salvando}
              onClick={() => executarAcao("confirmar", { confirmada: !aula.confirmada })}
            >
              {aula.confirmada ? "Desfazer confirmação" : "Confirmar aula dada"}
            </button>

            {aula.liberada_ate ? (
              <button
                type="button"
                className={shared.acaoSecundaria}
                disabled={salvando}
                onClick={() => executarAcao("reabrir", { reabrir: false })}
              >
                Fechar edição
              </button>
            ) : (
              !aula.edicao_professor_aberta && (
                <button
                  type="button"
                  className={shared.acaoSecundaria}
                  disabled={salvando}
                  onClick={() => executarAcao("reabrir", { reabrir: true })}
                >
                  Reabrir para alteração
                </button>
              )
            )}
          </div>
        </div>

        <div className={shared.card}>
          <h2 className={styles.secaoTitulo}>Alunos ({alunos.length})</h2>
          {alunos.length === 0 ? (
            <p className={shared.cardMeta}>Nenhum aluno nesta turma.</p>
          ) : (
            <ul className={shared.alunosLista}>
              {alunos.map((aluno) => (
                <li key={aluno.aluno_id} className={shared.alunoLinha}>
                  <span>
                    {aluno.posicao_ordem ?? "—"}. {aluno.nome_completo}
                  </span>
                  <span
                    className={
                      aluno.presente === false
                        ? shared.falta
                        : aluno.presente === true
                          ? shared.presente
                          : shared.semRegistro
                    }
                  >
                    {aluno.presente === false ? "Falta" : aluno.presente === true ? "Presente" : "Sem registro"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
