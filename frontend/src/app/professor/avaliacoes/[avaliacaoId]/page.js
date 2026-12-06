"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./page.module.css";
import Image from "next/image";
import logo from "@/assets/logo.png";
import ProfessorShell from "../../components/ProfessorShell";

const API_BASE = "/backend-api";

function urlImagem(src) {
  if (!src) return src;
  return src.startsWith("/media/") ? `${API_BASE}${src}` : src;
}

export default function VisualizarAvaliacaoPage() {
  const { avaliacaoId } = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [avaliacao, setAvaliacao] = useState(null);
  const [erros, setErros] = useState([]);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [mostrarGabarito, setMostrarGabarito] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        const [authRes, res] = await Promise.all([
          fetch(`${API_BASE}/api/teacher/auth`, { credentials: "include" }),
          fetch(`${API_BASE}/api/teacher/avaliacoes/${avaliacaoId}`, { credentials: "include" }),
        ]);
        const authData = await authRes.json();

        if (!authData.return) {
          router.push("/professor/login");
          return;
        }

        if (!res.ok) {
          const corpoErro = await res.text();
          let msg = `Falha ao carregar avaliação (status ${res.status})`;
          try {
            const json = JSON.parse(corpoErro);
            if (json.message) msg = json.message;
          } catch { }
          throw new Error(msg);
        }

        setAvaliacao(await res.json());
      } catch (error) {
        setErros([`Erro ao carregar avaliação: ${error.message}`]);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [avaliacaoId, router]);

  async function excluir() {
    setExcluindo(true);
    try {
      const res = await fetch(`${API_BASE}/api/teacher/avaliacoes/${avaliacaoId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error(`Falha ao excluir (status ${res.status})`);
      router.push("/professor/avaliacoes");
    } catch (error) {
      setErros([`Erro ao excluir avaliação: ${error.message}`]);
      setExcluindo(false);
      setConfirmandoExclusao(false);
    }
  }

  function emitirPdf(id) {
    window.open(`${API_BASE}/api/teacher/avaliacoes/${id}/pdf`, "_blank");
  }

  if (loading) {
    return (
      <div className={styles.pageLoading}>
        <div className={styles.cardLoading}>
          <div className={styles.headerLoading}>
            <Image src={logo} alt="Logo do SIAA" className={styles.loadingLogo} priority />
            <p className={styles.subtituloLoading}>Carregando...</p>
          </div>
        </div>
      </div>
    );
  }

  if (erros.length > 0 && !avaliacao) {
    return (
      <div className={styles.page}>
        <div className={styles.wrapper}>
          <ul className={styles.listaErros}>
            {erros.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
          <button className={styles.voltarBotao} onClick={() => router.push("/professor/avaliacoes")}>
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <ProfessorShell titulo="Avaliação">
      <div className={styles.wrapper}>
        <div className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>{avaliacao.titulo}</h1>
            <p className={styles.subtitle}>
              {avaliacao.disciplina} — Turma {avaliacao.turma} · {avaliacao.data}
            </p>
          </div>
          <button
            type="button"
            className={styles.voltarBotao}
            onClick={() => router.push("/professor/avaliacoes")}
          >
            Voltar
          </button>
        </div>

        {erros.length > 0 && (
          <ul className={styles.listaErros}>
            {erros.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        )}

        <div className={styles.acoesBarra}>
          <button
            className={styles.acaoBotaoSecundario}
            onClick={() => emitirPdf(avaliacaoId)}
          >
            Emitir PDF
          </button>

          {/* aguardando referência de /coordenacao/advertencias para "Emitir boletim" */}

          <button
            className={styles.acaoBotaoSecundario}
            onClick={() => router.push(`/professor/avaliacoes/${avaliacaoId}/editar`)}
          >
            Editar
          </button>

          <button
            className={styles.acaoBotaoSecundario}
            onClick={() => setMostrarGabarito((v) => !v)}
          >
            {mostrarGabarito ? "Ocultar gabarito" : "Ver gabarito"}
          </button>

          <button
            className={styles.acaoBotaoSecundario}
            onClick={() => router.push(`/professor/avaliacoes/${avaliacaoId}/corrigir`)}
          >
            Corrigir
          </button>

          {!confirmandoExclusao ? (
            <button className={styles.removerVinculoBotao} onClick={() => setConfirmandoExclusao(true)}>
              Excluir
            </button>
          ) : (
            <div className={styles.confirmacaoExclusao}>
              <span>Confirmar exclusão?</span>
              <button onClick={excluir} disabled={excluindo}>
                {excluindo ? "Excluindo..." : "Sim"}
              </button>
              <button onClick={() => setConfirmandoExclusao(false)} disabled={excluindo}>
                Não
              </button>
            </div>
          )}
        </div>

        {mostrarGabarito && avaliacao && (
          <div className={styles.vinculoCard}>
            <div className={styles.vinculoHeader}>
              <span className={styles.vinculoNumero}>Gabarito</span>
            </div>
            <table className={styles.gabaritoTabela}>
              <thead>
                <tr>
                  <th>Questão</th>
                  <th>Gabarito</th>
                </tr>
              </thead>
              <tbody>
                {avaliacao.questoes.flatMap((q, index) => {
                  const linhas = [];
                  const corretas = (q.alternativas || []).filter((a) => a.correta).map((a) => a.letra);
                  linhas.push({
                    key: `q-${q.id}`,
                    rotulo: `${index + 1}`,
                    resposta: q.tipo === "OBJETIVA"
                      ? corretas.length > 0 ? corretas.join(", ") : "—"
                      : "Subjetiva",
                  });
                  (q.subquestoes || []).forEach((sq) => {
                    const subCorretas = (sq.alternativas || []).filter((a) => a.correta).map((a) => a.letra);
                    linhas.push({
                      key: `sq-${sq.id}`,
                      rotulo: `${index + 1}.${sq.letra_subquestao || sq.letra || ""}`,
                      resposta: sq.tipo === "OBJETIVA"
                        ? subCorretas.length > 0 ? subCorretas.join(", ") : "—"
                        : "Subjetiva",
                    });
                  });
                  return linhas;
                }).map((linha) => (
                  <tr key={linha.key}>
                    <td>{linha.rotulo}</td>
                    <td>{linha.resposta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className={styles.secaoDivisor}>
          <h2 className={styles.secaoTitulo}>Questões</h2>
          <p className={styles.secaoSubtitulo}>{avaliacao.questoes.length} questões nesta avaliação.</p>
        </div>

        {avaliacao.questoes.map((q, index) => (
          <div key={q.id} className={styles.vinculoCard}>
            <div className={styles.vinculoHeader}>
              <span className={styles.vinculoNumero}>Questão {index + 1}</span>
              <span className={q.tipo === "OBJETIVA" ? styles.tipoAtivo : styles.tipoBotao}>
                {q.tipo === "OBJETIVA" ? "Objetiva" : "Subjetiva"}
              </span>
            </div>

            <p className={styles.enunciadoTexto}>{q.enunciado}</p>

            {q.imagem && (
              <img src={urlImagem(q.imagem)} alt="" className={styles.imagemPreview} />
            )}

            {q.tipo === "OBJETIVA" && (
              <div className={styles.alternativas}>
                {q.alternativas.map((alt) => (
                  <div
                    key={alt.letra}
                    className={alt.correta ? styles.alternativaCorreta : styles.alternativaLinhaView}
                  >
                    <span className={styles.alternativaLetra}>{alt.letra})</span>
                    <span>{alt.texto}</span>
                  </div>
                ))}
              </div>
            )}

            {(q.subquestoes || []).map((sq) => (
              <div key={sq.id} className={styles.subquestaoView}>
                <p className={styles.enunciadoTexto}>
                  <strong>{sq.letra})</strong> {sq.enunciado}
                </p>
                {sq.tipo === "OBJETIVA" && sq.alternativas.length > 0 && (
                  <div className={styles.alternativas}>
                    {sq.alternativas.map((alt) => (
                      <div
                        key={alt.letra}
                        className={alt.correta ? styles.alternativaCorreta : styles.alternativaLinhaView}
                      >
                        <span className={styles.alternativaLetra}>{alt.letra})</span>
                        <span>{alt.texto}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </ProfessorShell>
  );
}