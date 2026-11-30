import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { ultimaBusca } from "../../hooks/ultimaBusca";
import styles from "./Trilha.module.css";

/**
 * "Voltar" + trilha no topo dos perfis (H11). "Início" leva à busca com os
 * mesmos filtros. `meio` são os níveis entre o Início e a tela atual.
 */
export function Trilha({ atual, meio = [] }) {
  const location = useLocation();
  const navigate = useNavigate();
  const inicio = { pathname: "/", search: ultimaBusca() };

  function voltar() {
    // "default" = a pessoa chegou direto por um link; não há tela anterior no site
    if (location.key !== "default") navigate(-1);
    else navigate(inicio, { state: { restaurar: true } });
  }

  return (
    <div className={styles.trilha}>
      <button type="button" className={styles.voltar} onClick={voltar}>
        <ArrowLeft size={16} aria-hidden="true" /> Voltar
      </button>
      <nav aria-label="Trilha de navegação">
        <ol>
          <li>
            <Link to={inicio} state={{ restaurar: true }}>
              Início
            </Link>
          </li>
          {meio.map((m) => (
            <li key={m.to}>
              <ChevronRight size={14} aria-hidden="true" />
              <Link to={m.to}>{m.texto}</Link>
            </li>
          ))}
          <li aria-current="page">
            <ChevronRight size={14} aria-hidden="true" />
            {atual}
          </li>
        </ol>
      </nav>
    </div>
  );
}
