"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Footer.module.css";

const COLUNAS = [
  {
    titulo: "Acesso",
    links: [
      { href: "/aluno", label: "Aluno" },
      { href: "/responsavel", label: "Responsável" },
      { href: "/professor", label: "Professor" },
      { href: "/coordenacao", label: "Coordenação" },
    ],
  },
  {
    titulo: "Sistema",
    links: [
      { href: "/blog", label: "Blog" },
      { href: "/documentacao", label: "Documentação" },
      { href: "/corrigir", label: "Correção de dados" },
      { href: "/", label: "Página inicial" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();
  const ano = new Date().getFullYear();

  if (pathname === "/history") return null;

  return (
    <footer className={styles.footer}>
      <div className={styles.accentBar} aria-hidden="true" />
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <div className={styles.logos}>
              <Image
                src="/brasao-piaui.webp"
                alt="Brasão do Estado do Piauí"
                width={72}
                height={75}
                className={styles.logoBrasao}
              />
              <span className={styles.divisor} aria-hidden="true" />
              <Image
                src="/logo_seduc.png"
                alt="Logo da SEDUC"
                width={140}
                height={41}
                className={styles.logoSeduc}
              />
            </div>
            <p className={styles.brandName}>
              SIAA — Sistema Integrado de Acompanhamento Acadêmico
            </p>
            <p className={styles.brandText}>
              Plataforma oficial de gestão pedagógica da rede estadual de
              ensino do Piauí, integrando alunos, responsáveis, professores e
              equipe de coordenação.
            </p>
            <p className={styles.brandOrg}>
              Governo do Estado do Piauí
              <br />
              Secretaria de Estado da Educação (SEDUC)
            </p>
          </div>

          {COLUNAS.map((coluna) => (
            <nav key={coluna.titulo} className={styles.coluna} aria-label={coluna.titulo}>
              <h2 className={styles.colunaTitulo}>{coluna.titulo}</h2>
              <ul className={styles.colunaLista}>
                {coluna.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={styles.link}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className={styles.bottomBar}>
          <p className={styles.copyright}>
            © {ano} SIAA-SEDUC. Todos os direitos reservados.
          </p>
          <p className={styles.selo}>
            FAPEPI · Secretaria de Estado da Educação do Piauí
          </p>
        </div>
      </div>
    </footer>
  );
}
