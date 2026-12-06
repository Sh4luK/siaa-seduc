import "./globals.css";
import LogoutButton from "../components/LogoutButton";
import Footer from "../components/Footer";

export const metadata = {
  title: "Sistema Integrado de Acompanhamento Acadêmico (FAPEPI/SEDUC)"
} 

export default function RootLayout({ children }) {
  return (
    <html lang="pt-br" data-scroll-behavior="smooth">
      <body>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>{children}</div>
        <Footer />
        <LogoutButton />
      </body>
    </html>
  );
}
