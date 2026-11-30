import { Header } from "../Header/Header";
import { Footer } from "../Footer/Footer";
import { PularPara } from "../Navegacao/PularPara";

/** Layout padrão das páginas públicas: fundo terracota + Header + conteúdo + Footer. */
export function PageShell({ children, pular }) {
  return (
    <div className="page-shell">
      <PularPara {...pular} />
      <Header />
      {children}
      <Footer />
    </div>
  );
}
