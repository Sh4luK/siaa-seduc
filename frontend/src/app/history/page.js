import Link from "next/link";
import styles from "./page.module.css";

export const metadata = { title: "História do Projeto" };

const CREDITOS = [
  {
    tipo: "titulo",
    linhas: ["SIAA-SEDUC"],
  },
  {
    tipo: "subtitulo",
    linhas: ["Sistema Integrado de Acompanhamento Acadêmico"],
  },
  {
    tipo: "texto",
    linhas: ["uma produção"],
  },
  {
    tipo: "rotulo",
    linhas: ["Projeto FAPEPI / SEDUC-PI"],
  },
  {
    tipo: "secao",
    linhas: ["A História"],
  },
  {
    tipo: "paragrafo",
    linhas: [
      "Nascido no Ceti Calisto Lobo, em Floriano, Piauí,",
      "o SIAA-SEDUC é uma plataforma web criada por estudantes",
      "para aproximar escola, famílias e comunidade.",
      "Em vez de informações espalhadas entre cadernos e",
      "mensagens, tudo acontece em um só lugar.",
    ],
  },
  {
    tipo: "secao",
    linhas: ["O Elenco"],
  },
  {
    tipo: "lista",
    linhas: [
      "Desenvolvido por estudantes do Ceti Calisto Lobo",
      "4 bolsistas Seduc Tec em ciclo de pesquisa e desenvolvimento",
      "José Cipriano — estudante com mais contribuições",
      "Comunidade escolar do Piauí como parceira real",
    ],
  },
  {
    tipo: "secao",
    linhas: ["As Tecnologias"],
  },
  {
    tipo: "lista",
    linhas: [
      "Next.js 16 com App Router",
      "React 19",
      "Django 5",
      "Django REST Framework",
      "SQLite no desenvolvimento · PostgreSQL em produção",
    ],
  },
  {
    tipo: "secao",
    linhas: ["Os Módulos"],
  },
  {
    tipo: "lista",
    linhas: [
      "Aluno — boletim, frequência e horários",
      "Responsável — acompanhamento do estudante",
      "Professor — notas, frequência, conteúdos e comunicados",
      "Coordenação — turmas, calendário e gestão escolar",
      "Blog — publicações para a comunidade",
    ],
  },
  {
    tipo: "secao",
    linhas: ["Os Bastidores"],
  },
  {
    tipo: "paragrafo",
    linhas: [
      "Frontend em Next.js e React, organizado em rotas",
      "por perfil. Backend em Django e DRF centralizando",
      "as regras do domínio escolar. Notas decimais por",
      "trimestre, médias, recuperação e frequências",
      "vinculadas a turmas, disciplinas e professores.",
    ],
  },
  {
    tipo: "secao",
    linhas: ["A Trilha Sonora"],
  },
  {
    tipo: "paragrafo",
    linhas: [
      "Código escrito linha a linha por estudantes",
      "que aprendem tecnologia construindo algo real,",
      "ligado à educação pública do Piauí.",
    ],
  },
  {
    tipo: "secao",
    linhas: ["Agradecimentos Especiais"],
  },
  {
    tipo: "lista",
    linhas: [
      "FAPEPI — Fundação de Amparo à Pesquisa do Piauí",
      "SEDUC — Secretaria de Estado da Educação",
      "Governo do Estado do Piauí",
      "Ceti Calisto Lobo — Floriano, PI",
      "Você — por ter chegado até o fim dos créditos",
    ],
  },
  {
    tipo: "rotulo",
    linhas: [
      "Aplicação: siaa-frontend.vercel.app",
      "Código: github.com/Sh4luK/siaa-seduc",
      "Documentação técnica no repositório",
    ],
  },
  {
    tipo: "fim",
    linhas: [
      "O sistema continua em desenvolvimento.",
      "Esta é apenas uma cena do filme.",
      "Fim — ou quase…",
    ],
  },
];

function Bloco({ bloco }) {
  return (
    <div className={`${styles.bloco} ${styles[bloco.tipo]}`}>
      {bloco.linhas.map((linha, i) => (
        <p key={i} className={styles.linha}>
          {linha}
        </p>
      ))}
    </div>
  );
}

export default function HistoryPage() {
  return (
    <main className={styles.cinema}>
      <Link href="/" className={styles.voltar}>
        ← sair do cinema
      </Link>

      <div className={styles.espaco} aria-hidden="true">
        <div className={styles.rolagem}>
          {CREDITOS.map((bloco, i) => (
            <Bloco key={i} bloco={bloco} />
          ))}
          {CREDITOS.map((bloco, i) => (
            <Bloco key={`dup-${i}`} bloco={bloco} />
          ))}
        </div>
      </div>

      <div className={styles.sombra} aria-hidden="true" />
    </main>
  );
}
