import Image from "next/image";
import Link from "next/link";
import logo from "../assets/CalistoLogoLogo.png";
import styles from "./page.module.css";

export const metadata = { title: { absolute: "SIAA SEDUC | Portal de Acesso" } };

const ACCESS_POINTS = [
  {
    href: "/aluno",
    label: "Aluno",
    description: "Veja notas, frequência e horários de aula.",
    tab: "student",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 9l-10 -4l-10 4l10 4l10 -4v6" />
        <path d="M6 10.6v5.4a6 3 0 0 0 12 0v-5.4" />
      </svg>
    ),
  },
  {
    href: "/responsavel",
    label: "Responsável",
    description: "Acompanhe o desempenho do seu filho ou filha.",
    tab: "guardian",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 6a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />
        <path d="M17 10a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
        <path d="M3 10a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
        <path d="M4.5 18a4.5 4.5 0 0 1 15 0" />
        <path d="M2.5 17a3.5 3.5 0 0 1 3 -3.5" />
        <path d="M21.5 17a3.5 3.5 0 0 0 -3 -3.5" />
      </svg>
    ),
  },
  {
    href: "/professor",
    label: "Professor",
    description: "Lance notas, registre frequência e gerencie turmas.",
    tab: "teacher",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21v-13l9 -4l9 4v13" />
        <path d="M13 13h4v8h-10v-6h6" />
        <path d="M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" />
      </svg>
    ),
  },
  {
    href: "/coordenacao",
    label: "Organização",
    description: "Gerencie alunos, turmas, professores e configurações do sistema.",
    tab: "staff",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a1 1 0 0 0 1 1h2a1 1 0 0 0 1 -1v-1a1 1 0 0 0 -1 -1h-2a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1" />
        <path d="M12 7v1m0 8v1" />
        <path d="M3 6a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
      </svg>
    ),
  },
  {
    href: "/blog",
    label: "Blog",
    description: "Acesse publicações e compartilhe ideias com a comunidade escolar.",
    tab: "blog",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
        <path d="M4 5.5v16" />
        <path d="M8 7h8M8 11h8M8 15h5" />
      </svg>
    ),
  },
];

const TUTORIAL = [
  {
    modulo: "Aluno",
    cor: "student",
    login: "/aluno/login",
    resumo: "Consulte notas, frequência, horários e envie atividades.",
    itens: [
      { href: "/aluno/atividades", texto: "Atividades: liste, abra e envie respostas" },
      { href: "/aluno/atividades/envios", texto: "Meus envios: acompanhe notas e correções" },
      { href: "/aluno/boletim", texto: "Boletim: notas e médias por disciplina" },
      { href: "/aluno/frequencia", texto: "Frequência: presenças e faltas" },
      { href: "/aluno/horarios", texto: "Horários: grade de aulas da turma" },
      { href: "/aluno/conteudos", texto: "Conteúdos: materiais publicados" },
      { href: "/aluno/cronograma", texto: "Cronograma: eventos e prazos" },
      { href: "/chat", texto: "Chat: converse com alunos de outras turmas" },
    ],
  },
  {
    modulo: "Responsável",
    cor: "guardian",
    login: "/responsavel/login",
    resumo: "Acompanhe o desempenho do estudante vinculado.",
    itens: [
      { texto: "Selecione o aluno após o login", href: null },
      { texto: "Boletim do estudante", href: null },
      { texto: "Frequência e faltas", href: null },
      { texto: "Avaliações", href: null },
      { texto: "Advertências", href: null },
      { texto: "Mensagens com professores e coordenação", href: null },
    ],
  },
  {
    modulo: "Professor",
    cor: "teacher",
    login: "/professor/login",
    resumo: "Gerencie turmas, notas, frequência e publicações.",
    itens: [
      { href: "/professor/turmas", texto: "Turmas: liste e abra cada turma" },
      { href: "/professor/atividades/novo", texto: "Atividades: crie e corrija envios" },
      { href: "/professor/avaliacoes/novo", texto: "Avaliações: crie e corrija" },
      { href: "/professor/notas", texto: "Notas: lançamento por turma" },
      { href: "/professor/frequencia", texto: "Frequência: registro de presença" },
      { href: "/professor/conteudos/novo", texto: "Conteúdos: publique materiais" },
      { href: "/professor/comunicados/novo", texto: "Comunicados: avise a turma" },
      { href: "/professor/mensagem", texto: "Mensagens com alunos e responsáveis" },
    ],
  },
  {
    modulo: "Organização",
    cor: "staff",
    login: "/coordenacao/login",
    resumo: "Administração geral: cadastros, notas, advertências e comunicados.",
    itens: [
      { href: "/coordenacao/alunos", texto: "Alunos: cadastrar e editar" },
      { href: "/coordenacao/professores", texto: "Professores: cadastrar e editar" },
      { href: "/coordenacao/disciplinas", texto: "Disciplinas" },
      { href: "/coordenacao/horarios", texto: "Horários por turma" },
      { href: "/coordenacao/notas", texto: "Notas por turma" },
      { href: "/coordenacao/frequencias", texto: "Frequências por turma" },
      { href: "/coordenacao/advertencias", texto: "Advertências: criar e gerenciar" },
      { href: "/coordenacao/comunicados", texto: "Comunicados oficiais" },
      { href: "/coordenacao/calendario", texto: "Calendário escolar" },
      { href: "/coordenacao/solicitacoes", texto: "Solicitações dos alunos" },
    ],
  },
  {
    modulo: "Blog",
    cor: "blog",
    login: "/blog/login",
    resumo: "Publicações da comunidade escolar.",
    itens: [
      { href: "/blog", texto: "Blog: leia as publicações" },
      { href: "/blog/novo", texto: "Novo: escreva uma publicação" },
      { texto: "Perfil do autor e seus posts", href: null },
    ],
  },
];

export default function Home() {
  return (
    <main className={styles.page}>
      <div className={styles.topBar}>
        <span>Governo do Estado do Piauí</span>
        <span className={styles.topBarDivider} aria-hidden="true" />
        <span>Secretaria de Estado da Educação</span>
      </div>

      <div className={styles.container}>
        <div className={styles.masthead}>
          <Image src={logo} alt="Logo do SIAA" className={styles.logo} priority />
          <div className={styles.mastheadText}>
            <p className={styles.eyebrow}>Portal de Acesso</p>
            <h1 className={styles.title}>SIAA</h1>
            <p className={styles.subtitle}>
              Sistema Integrado de Acompanhamento Acadêmico. Selecione seu perfil para continuar.
            </p>
          </div>
        </div>

        <div className={styles.split}>
          <aside className={styles.tutorial}>
            <div className={styles.tutorialHeader}>
              <h2 className={styles.tutorialTitle}>Tutorial de uso</h2>
              <p className={styles.tutorialSub}>
                O que cada painel permite fazer. Clique em um módulo para ver os atalhos.
              </p>
            </div>
            {TUTORIAL.map((secao) => (
              <details key={secao.modulo} className={styles.tutSection} data-tab={secao.cor}>
                <summary className={styles.tutSummary}>
                  <span className={styles.tutModulo}>{secao.modulo}</span>
                  <span className={styles.tutResumo}>{secao.resumo}</span>
                </summary>
                <ul className={styles.tutLista}>
                  {secao.itens.map((item) => (
                    <li key={item.texto}>
                      {item.href ? (
                        <Link href={item.href} className={styles.tutLink}>
                          {item.texto}
                        </Link>
                      ) : (
                        <span className={styles.tutLinkStatic}>{item.texto}</span>
                      )}
                    </li>
                  ))}
                  <li className={styles.tutLogin}>
                    <Link href={secao.login} className={styles.tutLoginLink}>
                      Ir para o login →
                    </Link>
                  </li>
                </ul>
              </details>
            ))}
            <Link href="/documentacao" className={styles.tutDocLink}>
              Ver documentação completa →
            </Link>
          </aside>

          <section className={styles.cardsColumn} aria-label="Perfis de acesso">
            <div className={styles.cardsHeader}>
              <h2 className={styles.cardsTitle}>Acesso por perfil</h2>
              <p className={styles.cardsSub}>Escolha o cartão do seu perfil para entrar.</p>
            </div>
            <div className={styles.grid}>
              {ACCESS_POINTS.map((point) => (
                <Link key={point.href} href={point.href} className={styles.card} data-tab={point.tab}>
                  <span className={styles.iconCircle}>{point.icon}</span>
                  <div className={styles.cardBody}>
                    <span className={styles.cardLabel}>{point.label}</span>
                    <span className={styles.cardDescription}>{point.description}</span>
                  </div>
                  <span className={styles.cardArrow} aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 6l6 6l-6 6" />
                    </svg>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <footer className={styles.footer}>
          <span className={styles.rule} aria-hidden="true" />
          <p>&copy; 2026 SIAA · Secretaria de Estado da Educação do Piauí</p>
        </footer>
      </div>
    </main>
  );
}
