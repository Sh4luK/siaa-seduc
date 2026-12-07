"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import logo from "@/assets/logo.png";
import styles from "../page.module.css";

const API_BASE = "/backend-api";

const NAV_ITEMS = [
  {
    href: "/coordenacao",
    label: "Início",
    exato: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12l-2 0l9 -9l9 9l-2 0" />
        <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7" />
        <path d="M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/professores",
    label: "Professores",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21v-13l9 -4l9 4v13" />
        <path d="M13 13h4v8h-10v-6h6" />
        <path d="M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/alunos",
    label: "Alunos",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 9l-10 -4l-10 4l10 4l10 -4v6" />
        <path d="M6 10.6v5.4a6 3 0 0 0 12 0v-5.4" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/calendario",
    label: "Calendário",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" />
        <path d="M16 3v4" />
        <path d="M8 3v4" />
        <path d="M4 11h16" />
        <path d="M11 15h1" />
        <path d="M12 15v3" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/horarios",
    label: "Horários",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 7v5l3 3" />
        <path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/advertencias",
    label: "Advertências",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 9v4" />
        <path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" />
        <path d="M12 16h.01" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/avaliacoes",
    label: "Avaliações",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 12h6" />
        <path d="M9 16h6" />
        <path d="M14 3v4a1 1 0 0 0 1 1h4" />
        <path d="M5 3h9l5 5v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/comunicados",
    label: "Comunicados",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z" />
        <path d="M3 7l9 6l9 -6" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/mensagem",
    label: "Mensagens",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 9h8" />
        <path d="M8 13h6" />
        <path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12z" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/notas",
    label: "Notas",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 12h6" /><path d="M9 16h6" />
        <path d="M14 3v4a1 1 0 0 0 1 1h4" />
        <path d="M5 3h9l5 5v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/frequencias",
    label: "Aulas salvas",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3l8 -8" />
        <path d="M20 12v6a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h9" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/disciplinas",
    label: "Disciplinas",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0" />
        <path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0" />
        <path d="M3 6l0 13" /><path d="M12 6l0 13" /><path d="M21 6l0 13" />
      </svg>
    ),
  },
  {
    href: "/coordenacao/solicitacoes",
    label: "Solicitações",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 6l6 6l-6 6" />
        <circle cx="12" cy="12" r="9" />
      </svg>
    ),
  },
  {
    href: "/corrigir/turmas",
    label: "Turmas",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" />
        <path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        <path d="M21 21v-2a4 4 0 0 0 -3 -3.85" />
      </svg>
    ),
  },
];

const TITULOS = [
  ["/coordenacao/professores", "Professores"],
  ["/coordenacao/alunos", "Alunos"],
  ["/coordenacao/calendario", "Calendário"],
  ["/coordenacao/horarios", "Horários"],
  ["/coordenacao/advertencias", "Advertências"],
  ["/coordenacao/avaliacoes", "Avaliações"],
  ["/coordenacao/comunicados", "Comunicados"],
  ["/coordenacao/mensagem", "Mensagens"],
  ["/coordenacao/notas", "Notas"],
  ["/coordenacao/frequencias", "Aulas salvas"],
  ["/coordenacao/disciplinas", "Disciplinas"],
  ["/coordenacao/solicitacoes", "Solicitações"],
  ["/corrigir", "Turmas"],
];

function iniciaisDe(nome) {
  if (!nome) return "C";
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function CoordenacaoShell({ children }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [coordenador, setCoordenador] = useState(null);
  const [pendentes, setPendentes] = useState(0);

  useEffect(() => {
    fetch(`${API_BASE}/api/coordenacao/auth`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => { if (d.return) setCoordenador(d.coordenador || null); })
      .catch(() => {});

    fetch(`${API_BASE}/api/coordenacao/solicitacoes`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const total = (d?.solicitacoes || []).filter((s) => s.status === "PENDENTE").length;
        setPendentes(total);
      })
      .catch(() => {});
  }, []);

  function isActive(item) {
    if (item.exato) return pathname === item.href;
    if (item.href === "/corrigir/turmas") return pathname.startsWith("/corrigir/turmas");
    return pathname === item.href || pathname.startsWith(item.href + "/");
  }

  const titulo = TITULOS.find(([prefixo]) => pathname.startsWith(prefixo))?.[1] ?? "Painel da Organização";

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button
          className={styles.menuButton}
          aria-label="Abrir menu"
          onClick={() => setMenuOpen(true)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="18" x2="20" y2="18" />
          </svg>
        </button>

        <Link href="/coordenacao" className={styles.headerBrand}>
          <Image src={logo} alt="Logo do SIAA" className={styles.headerLogo} priority />
          <span className={styles.headerBrandText}>SIAA</span>
        </Link>

        <span className={styles.headerTitle}>{titulo}</span>

        <div className={styles.headerUser}>
          <span className={styles.headerUserName}>{coordenador?.nome_completo || "Coordenador"}</span>
          <span className={styles.headerUserClass}>{coordenador?.escola || "Coordenação"}</span>
        </div>
      </header>

      <div className={styles.shell}>
        <aside className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ""}`}>
          <div className={styles.sidebarProfile}>
            <span className={styles.avatar}>{iniciaisDe(coordenador?.nome_completo)}</span>
            <div className={styles.sidebarProfileInfo}>
              <span className={styles.studentName}>{coordenador?.nome_completo || "Coordenador"}</span>
              <span className={styles.studentClass}>{coordenador?.escola || "Coordenação"}</span>
            </div>
          </div>

          <nav className={styles.nav}>
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={isActive(item) ? styles.navLinkActive : styles.navLink}
                onClick={() => setMenuOpen(false)}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                {item.label}
                {item.href === "/coordenacao/solicitacoes" && pendentes > 0 && (
                  <span className={styles.navBadge}>{pendentes}</span>
                )}
              </Link>
            ))}
          </nav>
        </aside>

        {menuOpen && (
          <button className={styles.overlay} aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />
        )}

        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
