import CoordenacaoClientLayout from "./CoordenacaoClientLayout";

export const metadata = { title: { absolute: "SIAA SEDUC | Painel da Coordenação" } };

export default function CoordenacaoLayout({ children }) {
  return <CoordenacaoClientLayout>{children}</CoordenacaoClientLayout>;
}
