import { Link } from "react-router-dom";
import { Building2 } from "lucide-react";
import { AVISO_SUPORTE, EMAIL_SUPORTE } from "../../data/suporte";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p className={styles.lema}>
        Juntos por um mundo com mais lares e menos abandono.
      </p>
      <nav aria-label="Ajuda" className={styles.links}>
        <Link to="/ajuda">Como funciona a adoção</Link>
        <Link to="/ajuda#duvidas">Dúvidas frequentes</Link>
        <Link to="/como-ajudar">Quero ajudar</Link>
      </nav>
      <p className={styles.lema}>
        Suporte: {EMAIL_SUPORTE} ({AVISO_SUPORTE})
      </p>
      <Link to="/login" className={styles.instituicao}>
        <Building2 size={14} aria-hidden="true" /> É uma ONG ou abrigo? Acesse o painel da instituição
      </Link>
    </footer>
  );
}
