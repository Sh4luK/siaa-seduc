"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import logo from "../../../../assets/logo.png";
import styles from "../page.module.css";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function icone(path) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {path}
    </svg>
  );
}

const ICONE_HOME = icone(<><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></>);
const ICONE_DOC = icone(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M9 15l2 2 4-4" /></>);
const ICONE_CAL_CHECK = icone(<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" /><path d="M9 16l2 2 4-4" /></>);
const ICONE_CLOCK = icone(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
const ICONE_MSG = icone(<><path d="M8 9h8" /><path d="M8 13h6" /><path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-5 3v-3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h12z" /></>);
const ICONE_MAIL = icone(<><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /><path d="M3 7l9 6 9-6" /></>);
const ICONE_WARN = icone(<><path d="M12 9v4" /><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636-2.87l-8.106-13.536a1.914 1.914 0 0 0-3.274 0z" /><path d="M12 16h.01" /></>);
const ICONE_CAL = icone(<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" /></>);
const ICONE_BACK = icone(<><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></>);

function iniciaisDe(nome) {
  if (!nome) return "R";
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function ResponsavelShell({ children }) {
  const params = useParams();
  const pathname = usePathname();
  const alunoId = params?.alunoId;
  const [menuOpen, setMenuOpen] = useState(false);
  const [responsavel, setResponsavel] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/responsavel/auth`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => { if (d.return) setResponsavel(d.responsavel || null); })
      .catch(() => {});
  }, []);

  const base = `/responsavel/${alunoId}`;
  const ITENS = [
    { href: base, label: "Painel", icon: ICONE_HOME, exato: true },
    { href: `${base}/boletim`, label: "Boletim", icon: ICONE_DOC },
    { href: `${base}/frequencia`, label: "Frequência", icon: ICONE_CAL_CHECK },
    { href: `${base}/horario`, label: "Horário", icon: ICONE_CLOCK },
    { href: `${base}/mensagem`, label: "Mensagens", icon: ICONE_MSG },
    { href: `${base}/comunicados`, label: "Comunicados", icon: ICONE_MAIL },
    { href: `${base}/advertencias`, label: "Advertências", icon: ICONE_WARN },
    { href: `${base}/avaliacoes`, label: "Avaliações", icon: ICONE_DOC },
    { href: `${base}/calendario`, label: "Calendário", icon: ICONE_CAL },
  ];

  const ativo = ITENS.find((item) =>
    item.exato ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/")
  );
  const titulo = ativo?.label ?? "Painel";

  return (
    <div className={styles.page}>
      <header className={styles.respHeader}>
        <button
          className={styles.respMenuButton}
          aria-label="Abrir menu"
          onClick={() => setMenuOpen(true)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="18" x2="20" y2="18" />
          </svg>
        </button>

        <Link href={base} className={styles.respHeaderBrand}>
          <Image src={logo} alt="Logo do SIAA" className={styles.respHeaderLogo} priority />
          <span className={styles.respHeaderBrandText}>SIAA</span>
        </Link>

        <span className={styles.respHeaderTitle}>{titulo}</span>

        <div className={styles.respHeaderUser}>
          <span className={styles.respHeaderUserName}>{responsavel?.nome_completo || "Responsável"}</span>
          <span className={styles.respHeaderUserClass}>Responsável</span>
        </div>
      </header>

      <div className={styles.respShell}>
        <aside className={`${styles.respSidebar} ${menuOpen ? styles.respSidebarOpen : ""}`}>
          <div className={styles.respSidebarProfile}>
            <span className={styles.respAvatar}>{iniciaisDe(responsavel?.nome_completo)}</span>
            <div className={styles.respSidebarProfileInfo}>
              <span className={styles.respStudentName}>{responsavel?.nome_completo || "Responsável"}</span>
              <span className={styles.respStudentClass}>Responsável</span>
            </div>
          </div>

          <nav className={styles.respNav}>
            {ITENS.map((item) => {
              const ativoItem = item.exato
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={ativoItem ? styles.respNavLinkActive : styles.respNavLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span className={styles.respNavIcon}>{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link href="/responsavel" className={styles.respNavLink} onClick={() => setMenuOpen(false)}>
            <span className={styles.respNavIcon}>{ICONE_BACK}</span>
            Meus alunos
          </Link>
        </aside>

        {menuOpen && (
          <button className={styles.respOverlay} aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />
        )}

        <div className={styles.respContent}>
          <div className={styles.respMain}>{children}</div>
        </div>
      </div>
    </div>
  );
}
