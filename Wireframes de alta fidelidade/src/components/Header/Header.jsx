import { NavLink } from "react-router-dom";
import { Building2, Heart, Home } from "lucide-react";
import { Logo } from "../Logo/Logo";
import { IconeAjudar } from "../icones";
import { useFavorites } from "../../hooks/useFavorites";
import { Button } from "../Button/Button";
import styles from "./Header.module.css";

const navLinkClass = ({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link);

export function Header() {
  const { favoritos } = useFavorites();

  return (
    <header className={styles.header}>
      <NavLink to="/" className={styles.brand}>
        <Logo />
        <span>
          <strong className={styles.nomeSite}>Patas que Acolhem</strong>
          <span className={styles.tagline}>Mais lares. Mais histórias felizes.</span>
        </span>
      </NavLink>

      <nav className={styles.nav} aria-label="Principal">
        <NavLink to="/" end className={navLinkClass}>
          <Home size={16} /> Início
        </NavLink>
        <NavLink to="/abrigos" className={navLinkClass}>
          <Building2 size={16} /> Abrigos
        </NavLink>
        <NavLink to="/favoritos" className={navLinkClass}>
          <Heart size={16} /> Favoritos
          {favoritos.length > 0 && <span className={styles.favBadge}>{favoritos.length}</span>}
        </NavLink>
      </nav>

      <div className={styles.actions}>
        <Button to="/abrigos" variant="secondary" size="sm">
          <IconeAjudar size={16} aria-hidden="true" /> Quero Ajudar
        </Button>
      </div>
    </header>
  );
}
