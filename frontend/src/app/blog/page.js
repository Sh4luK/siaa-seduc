"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import logo from "@/assets/logo.png";
import styles from "./page.module.css";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const TIPO_LABEL = { ALUNO: "Aluno", PROFESSOR: "Professor", RESPONSAVEL: "Responsável", COORDENADOR: "Organização" };

function formatarData(iso) {
  const data = new Date(iso);
  return data.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

function resolverUrlArquivo(url) {
  if (!url) return null;
  return url.startsWith("http") ? url : `${API_BASE}${url}`;
}

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    async function init() {
      try {
        const authRes = await fetch(`${API_BASE}/api/blog/auth`, { credentials: "include" });
        const authData = await authRes.json();
        setUsuario(authData.return ? authData.usuario : null);

        const res = await fetch(`${API_BASE}/api/blog/posts`, { credentials: "include" });
        const data = await res.json();
        setPosts(data.posts || []);
      } finally {
        setCarregando(false);
      }
    }
    init();
  }, []);

  async function handleCurtir(postId) {
    if (!usuario) return;

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
            ...p,
            curtido_por_mim: !p.curtido_por_mim,
            total_curtidas: p.curtido_por_mim ? p.total_curtidas - 1 : p.total_curtidas + 1,
          }
          : p
      )
    );

    try {
      await fetch(`${API_BASE}/api/blog/posts/${postId}/curtir`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      const res = await fetch(`${API_BASE}/api/blog/posts`, { credentials: "include" });
      const data = await res.json();
      setPosts(data.posts || []);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <div className={styles.brand}>
            <Image src={logo} alt="Logo do SIAA" className={styles.brandLogo} priority />
            <span className={styles.brandText}>Blog SIAA</span>
          </div>

          {usuario ? (
            <div className={styles.userArea}>
              <Link href={`/blog/${usuario.nome_usuario}`} className={styles.avatarIniciaisTopbar}>
                {usuario.nome_completo?.trim().charAt(0) || "?"}
              </Link>
              <Link href={`/blog/${usuario.nome_usuario}`} className={styles.userNome}>
                {usuario.nome_completo}
              </Link>
              <Link href="/blog/novo" className={styles.botaoNovoPost}>
                + Novo post
              </Link>
            </div>
          ) : (
            <Link href="/blog/login" className={styles.botaoEntrar}>
              Entrar
            </Link>
          )}
        </div>
      </header>

      <main className={styles.feed}>
          {carregando ? (
            <p className={styles.vazio}>Carregando publicações…</p>
          ) : posts.length === 0 ? (
            <p className={styles.vazio}>Nenhuma publicação ainda.</p>
          ) : (
            posts.map((post) => (
              <article key={post.id} className={styles.postItem}>
                <span className={styles.avatarIniciais}>
                  {post.autor_nome?.trim().charAt(0) || "?"}
                </span>
                <div className={styles.postBody}>
                  <div className={styles.postMetaLinha}>
                    <Link href={`/blog/${post.autor_username}`} className={styles.postAutor}>
                      {post.autor_nome}
                    </Link>
                    <span className={styles.postMeta}>
                      {TIPO_LABEL[post.autor_tipo] || post.autor_tipo} · {formatarData(post.data_criacao)} · {post.tempo_leitura} min · {post.total_comentarios} {post.total_comentarios === 1 ? "comentário" : "comentários"}
                    </span>
                  </div>

                  <Link href={`/blog/post/${post.id}`} className={styles.postLink}>
                    <h2 className={styles.postTitulo}>{post.titulo}</h2>
                    {post.imagem_url && (
                      <img src={resolverUrlArquivo(post.imagem_url)} alt={post.titulo} className={styles.postImagem} />
                    )}
                    <p className={styles.postResumo}>{post.resumo}</p>
                  </Link>

                  <div className={styles.postAcoes}>
                    <button
                      className={`${styles.acaoBotao} ${post.curtido_por_mim ? styles.acaoBotaoAtivo : ""}`}
                      onClick={() => handleCurtir(post.id)}
                      disabled={!usuario}
                      title={usuario ? "Curtir" : "Entre para curtir"}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill={post.curtido_por_mim ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572" />
                      </svg>
                      {post.total_curtidas}
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
      </main>
    </div>
  );
}