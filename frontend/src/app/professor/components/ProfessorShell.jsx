"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import logo from "../../../assets/logo.png";
import layoutStyles from "../page.module.css";

const API_BASE = "/backend-api";

const ICONE_HOME = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <path d="M9 22V12h6v10" />
  </svg>
);

const ITENS_MENU = [
  { href: "/professor", label: "Início", icon: ICONE_HOME, exato: true },
  {
    href: "/professor/turmas",
    label: "Minhas turmas",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    href: "/professor/calendario",
    label: "Calendário Escolar",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4" />
        <path d="M8 2v4" />
        <path d="M3 10h18" />
      </svg>
    ),
  },
  {
    href: "/professor/frequencia",
    label: "Frequência",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4" />
        <path d="M8 2v4" />
        <path d="M3 10h18" />
        <path d="M9 16l2 2 4-4" />
      </svg>
    ),
  },
  {
    href: "/professor/frequencia/registros",
    label: "Aulas salvas",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3l8 -8" />
        <path d="M20 12v6a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h9" />
      </svg>
    ),
  },
  {
    href: "/professor/conteudos",
    label: "Conteúdos",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    href: "/professor/comunicados",
    label: "Comunicados",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
        <path d="M3 7l9 6 9-6" />
      </svg>
    ),
  },
  {
    href: "/professor/atividades",
    label: "Atividades",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="8" y="2" width="8" height="4" rx="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="M12 11h4" />
        <path d="M12 16h4" />
        <path d="M8 11h.01" />
        <path d="M8 16h.01" />
      </svg>
    ),
  },
  {
    href: "/professor/avaliacoes",
    label: "Avaliações",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M9 15l2 2 4-4" />
      </svg>
    ),
  },
  {
    href: "/professor/notas",
    label: "Lançar notas",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    ),
  },
  {
    href: "/professor/horarios",
    label: "Horários",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
  {
    href: "/professor/mensagem",
    label: "Mensagens",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 9h8" />
        <path d="M8 13h6" />
        <path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-5 3v-3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h12z" />
      </svg>
    ),
  },
];

function iniciaisDe(nome) {
  if (!nome) return "P";
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function ProfessorShell({ titulo = "", children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [nomeCompleto, setNomeCompleto] = useState("");
  const pathname = usePathname();
  // Item ativo: o de endereço mais específico que bate com a página atual
  // (ex.: "Aulas salvas" e não "Frequência" em /professor/frequencia/registros).
  const hrefAtivo = ITENS_MENU.filter((item) =>
    item.exato ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)
  ).reduce((maisLongo, item) => (item.href.length > maisLongo.length ? item.href : maisLongo), "");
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
        setNomeCompleto(authData.teacher.nome_completo);
      } catch {
        // A página filha já trata erros de autenticação; aqui só exibimos o nome.
      }
    }
    init();
  }, [router]);

  return (
    <div className={layoutStyles.page}>
      <header className={layoutStyles.header}>
        <button
          className={layoutStyles.menuButton}
          aria-label="Abrir menu"
          onClick={() => setMenuOpen(true)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="18" x2="20" y2="18" />
          </svg>
        </button>

        <Link href="/professor" className={layoutStyles.headerBrand}>
          <Image src={logo} alt="Logo do SIAA" className={layoutStyles.headerLogo} priority />
          <span className={layoutStyles.headerBrandText}>SIAA</span>
        </Link>

        <span className={layoutStyles.headerOrg}>
          Governo do Estado do Piauí · Secretaria de Estado da Educação
        </span>

        <span className={layoutStyles.headerTitle}>{titulo}</span>

        <div className={layoutStyles.headerUser}>
          <span className={layoutStyles.headerUserName}>{nomeCompleto}</span>
          <span className={layoutStyles.headerUserClass}>Professor</span>
        </div>
      </header>

      <div className={layoutStyles.shell}>
        <aside className={`${layoutStyles.sidebar} ${menuOpen ? layoutStyles.sidebarOpen : ""}`}>
          <div className={layoutStyles.sidebarProfile}>
            <span className={layoutStyles.avatar}>{iniciaisDe(nomeCompleto)}</span>
            <div className={layoutStyles.sidebarProfileInfo}>
              <span className={layoutStyles.studentName}>{nomeCompleto || "Professor"}</span>
              <span className={layoutStyles.studentClass}>Professor</span>
            </div>
          </div>

          <nav className={layoutStyles.nav}>
            {ITENS_MENU.map((item) => {
              const ativo = item.href === hrefAtivo;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={ativo ? layoutStyles.navLinkActive : layoutStyles.navLink}
                >
                  <span className={layoutStyles.navIcon}>{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {menuOpen && (
          <button
            className={layoutStyles.overlay}
            aria-label="Fechar menu"
            onClick={() => setMenuOpen(false)}
          />
        )}

        <div className={layoutStyles.content}>{children}</div>
      </div>
    </div>
  );
}
