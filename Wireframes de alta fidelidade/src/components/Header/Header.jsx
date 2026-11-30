import { NavLink, useLocation } from "react-router-dom";
import { ultimaBusca } from "../../hooks/ultimaBusca";
import { Building2, Heart, Home, LogIn } from "lucide-react";
import { useSessao } from "../../hooks/useSessao";
import { Logo } from "../Logo/Logo";
import { IconeAjudar } from "../icones";
import { useFavorites } from "../../hooks/useFavorites";
import { Button } from "../Button/Button";
import styles from "./Header.module.css";

const navLinkClass = ({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link);

export function Header() {
  const { favoritos } = useFavorites();
  const location = useLocation();
  const { abrigoId } = useSessao();
  // H11: "Início" e o logotipo voltam à busca com os mesmos filtros
  const inicio = { pathname: "/", search: location.pathname === "/" ? location.search : ultimaBusca() };

  return (
    <header className={styles.header}>
      <NavLink to={inicio} state={{ restaurar: true }} className={styles.brand}>
        <Logo />
        <span>
          <strong className={styles.nomeSite}>Patas que Acolhem</strong>
          <span className={styles.tagline}>Mais lares. Mais histórias felizes.</span>
        </span>
      </NavLink>

      <nav className={styles.nav} aria-label="Principal">
        <NavLink to={inicio} state={{ restaurar: true }} end className={navLinkClass}>
          <Home size={16} aria-hidden="true" /> Início
        </NavLink>
        <NavLink to="/abrigos" className={navLinkClass}>
          <Building2 size={16} aria-hidden="true" /> Abrigos
        </NavLink>
        <NavLink to="/favoritos" className={navLinkClass}>
          <Heart size={16} aria-hidden="true" /> Favoritos
          {favoritos.length > 0 && <span className={styles.favBadge}>{favoritos.length}</span>}
        </NavLink>
      </nav>

      <div className={styles.actions}>
        <Button to={abrigoId ? "/painel" : "/login"} variant="ghost" size="sm">
          <LogIn size={16} aria-hidden="true" /> {abrigoId ? "Meu painel" : "Sou uma ONG"}
        </Button>
        <Button to="/como-ajudar" variant="secondary" size="sm">
          <IconeAjudar size={16} aria-hidden="true" /> Quero Ajudar
        </Button>
      </div>
    </header>
  );
}
