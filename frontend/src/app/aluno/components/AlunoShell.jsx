"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import logo from "../../../assets/logo.png";
import layoutStyles from "../page.module.css";

const ITENS_MENU = [
  { href: "/aluno", label: "Início", icon: "ti-home", exato: true },
  { href: "/aluno/conteudos", label: "Conteúdos", icon: "ti-book" },
  { href: "/aluno/atividades", label: "Atividades", icon: "ti-clipboard-list" },
  { href: "/aluno/frequencia", label: "Frequência", icon: "ti-calendar-stats" },
  { href: "/aluno/boletim", label: "Boletim", icon: "ti-report" },
  { href: "/aluno/cronograma", label: "Cronograma", icon: "ti-calendar" },
  { href: "/aluno/horarios", label: "Horários", icon: "ti-clock" },
  { href: "/aluno/solicitacoes", label: "Responsáveis", icon: "ti-users-group" },
];

export default function AlunoShell({ children, titulo, nomeCompleto = "", turma = "" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className={layoutStyles.page}>
      <div className={layoutStyles.shell}>
        <aside className={`${layoutStyles.sidebar} ${menuOpen ? layoutStyles.sidebarOpen : ""}`}>
          <div className={layoutStyles.sidebarHeader}>
            <Image src={logo} alt="Logo do SIAA" className={layoutStyles.sidebarLogo} priority />
            <span className={layoutStyles.sidebarBrand}>SIAA</span>
          </div>

          <nav className={layoutStyles.nav}>
            {ITENS_MENU.map((item) => {
              const ativo = item.exato
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={ativo ? layoutStyles.navLinkActive : layoutStyles.navLink}
                >
                  <i className={item.icon} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className={layoutStyles.sidebarFooter}>
            <span className={layoutStyles.studentName}>{nomeCompleto}</span>
            <span className={layoutStyles.studentClass}>{turma}</span>
          </div>
        </aside>

        {menuOpen && (
          <button className={layoutStyles.overlay} aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />
        )}

        <div className={layoutStyles.content}>
          <header className={layoutStyles.topbar}>
            <button className={layoutStyles.menuButton} aria-label="Abrir menu" onClick={() => setMenuOpen(true)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            </button>
            <span className={layoutStyles.topbarTitle}>{titulo}</span>
          </header>

          {children}
        </div>
      </div>
    </div>
  );
}
