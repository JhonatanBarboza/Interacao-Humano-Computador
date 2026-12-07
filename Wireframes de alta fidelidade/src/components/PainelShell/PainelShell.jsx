import { Navigate, NavLink, useNavigate } from "react-router-dom";
import { Building2, CircleHelp, Home, LogOut, Newspaper, PawPrint, Plus } from "lucide-react";
import { getAbrigoById, useDados } from "../../data";
import { Logo } from "../Logo/Logo";
import { NovaAba } from "../Navegacao/NovaAba";
import { PularPara } from "../Navegacao/PularPara";
import { useSessao } from "../../hooks/useSessao";
import styles from "./PainelShell.module.css";

const MENU = [
  { to: "/painel", label: "Início", icon: Home, end: true },
  { to: "/painel/animais", label: "Meus animais", icon: PawPrint },
  { to: "/painel/cadastro", label: "Cadastrar animal", icon: Plus },
  { to: "/painel/pagina", label: "Página institucional", icon: Building2 },
  { to: "/painel/posts", label: "Resgates e eventos", icon: Newspaper },
  { to: "/painel/ajuda", label: "Ajuda", icon: CircleHelp },
];

const linkClass = ({ isActive }) => (isActive ? `${styles.menuLink} ${styles.ativo}` : styles.menuLink);

/**
 * Layout do painel da instituição. Redireciona para o login se não houver
 * sessão; passa o abrigo logado para a página via render prop.
 */
export function PainelShell({ children }) {
  const { abrigoId } = useSessao();
  const dados = useDados();
  const navigate = useNavigate();
  const abrigo = abrigoId ? getAbrigoById(dados, abrigoId) : null;

  if (!abrigo) return <Navigate to="/login" replace />;

  return (
    <div className={styles.shell}>
      <PularPara />
      <header className={styles.header}>
        <div className={styles.brand}>
          <Logo />
          <div>
            <strong>Patas que Acolhem</strong>
            <span>Painel da Instituição</span>
          </div>
        </div>
        <div className={styles.usuario}>
          <NavLink to={`/abrigo/${abrigo.id}`} target="_blank" className={styles.verPagina}>
            Ver página pública <NovaAba />
          </NavLink>
          <span className={styles.abrigoNome}>
            <span className={styles.avatar} aria-hidden="true">
              <Home size={16} />
            </span>
            {abrigo.nome}
          </span>
          <button
            type="button"
            className={styles.sair}
            // o Login encerra a sessão; antes disso, formulários alterados pedem confirmação
            onClick={() => navigate("/login", { state: { sair: true } })}
          >
            <LogOut size={15} /> Sair
          </button>
        </div>
      </header>

      <div className={styles.layout}>
        <nav className={styles.sidebar} aria-label="Menu do painel">
          {MENU.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              <item.icon size={18} aria-hidden="true" /> {item.label}
            </NavLink>
          ))}
          <p className={styles.sidebarRodape}>Juntos por mais lares e menos abandono.</p>
        </nav>
        <main id="conteudo" tabIndex={-1} className={styles.conteudo}>{children(abrigo)}</main>
      </div>
    </div>
  );
}
