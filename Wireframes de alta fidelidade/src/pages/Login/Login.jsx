import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";
import { Logo } from "../../components/Logo/Logo";
import { Button } from "../../components/Button/Button";
import { Field } from "../../components/Field/Field";
import { controlClass } from "../../components/Field/controlClass";
import { useDados } from "../../data";
import { AVISO_SUPORTE, EMAIL_SUPORTE } from "../../data/suporte";
import { useSessao } from "../../hooks/useSessao";
import { PularPara } from "../../components/Navegacao/PularPara";
import { useTitulo } from "../../hooks/useTitulo";
import styles from "./Login.module.css";

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Senha única das contas de demonstração (H20). Não é segurança real: não há backend. */
const SENHA_DEMO = "demo1234";

export function Login() {
  useTitulo("Entrar na instituição");
  const dados = useDados();
  const { abrigoId, entrar, sair } = useSessao();
  const navigate = useNavigate();
  const location = useLocation();
  const saindo = !!location.state?.sair;
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erros, setErros] = useState({});
  const [recuperacao, setRecuperacao] = useState("");

  // "Sair" só encerra a sessão depois que a navegação passa pela confirmação de alterações
  useEffect(() => {
    if (!saindo) return;
    sair();
    navigate("/login", { replace: true, state: null });
  }, [saindo, sair, navigate]);

  if (abrigoId && !saindo) return <Navigate to="/painel" replace />;

  const abrigoDoEmail = () => dados.abrigos.find((a) => a.email === email.trim().toLowerCase());

  function validar() {
    const e = {};
    if (!EMAIL_VALIDO.test(email.trim())) e.email = "Informe um e-mail válido, como contato@seuabrigo.org.br.";
    else if (!abrigoDoEmail()) e.email = "Não encontramos uma instituição com este e-mail. Confira se digitou corretamente.";
    if (!senha) e.senha = "Informe sua senha.";
    else if (!e.email && senha !== SENHA_DEMO) e.senha = "Senha incorreta. Confira e tente de novo ou use “Esqueci minha senha”.";
    return e;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    const e = validar();
    setErros(e);
    setRecuperacao("");
    if (Object.keys(e).length) {
      document.getElementById(Object.keys(e)[0])?.focus();
      return;
    }
    entrar(abrigoDoEmail().id);
    navigate("/painel");
  }

  function esqueciSenha() {
    if (!EMAIL_VALIDO.test(email.trim())) {
      setErros({ email: "Digite seu e-mail institucional para recuperar a senha." });
      document.getElementById("email")?.focus();
      return;
    }
    setErros({});
    setRecuperacao(
      `Demonstração: nenhum e-mail é enviado. Em um sistema real, ${email.trim()} receberia um link para criar uma nova senha. No protótipo, a senha das contas é ${SENHA_DEMO}.`,
    );
  }

  return (
    <div className={styles.shell}>
      <PularPara />
      <main id="conteudo" tabIndex={-1} className={styles.card}>
        <div className={styles.brand}>
          <Logo />
          <h1>Painel da Instituição</h1>
          <p>Acesse para gerenciar os animais e a página do seu abrigo.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <Field label="E-mail institucional" htmlFor="email" required error={erros.email}>
            <input
              id="email"
              type="email"
              autoComplete="username"
              className={controlClass}
              placeholder="contato@seuabrigo.org.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Senha" htmlFor="senha" required error={erros.senha}>
            <input
              id="senha"
              type={mostrarSenha ? "text" : "password"}
              autoComplete="current-password"
              className={controlClass}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </Field>
          <div className={styles.linha}>
            <button type="button" className={styles.link} aria-pressed={mostrarSenha} onClick={() => setMostrarSenha((v) => !v)}>
              {mostrarSenha ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />} Mostrar senha
            </button>
            <button type="button" className={styles.link} onClick={esqueciSenha}>
              Esqueci minha senha
            </button>
          </div>
          <div role="status" aria-live="polite">
            {recuperacao && <p className={styles.sucesso}>{recuperacao}</p>}
          </div>
          <Button type="submit" size="lg" block>
            <Lock size={16} aria-hidden="true" /> Entrar no painel
          </Button>
        </form>

        <div className={styles.novo}>
          <h2>Seu abrigo ainda não participa?</h2>
          <p>
            Para pedir o cadastro, escreva para <strong>{EMAIL_SUPORTE}</strong> ({AVISO_SUPORTE}) informando o nome da instituição, a
            cidade e um contato do responsável.
          </p>
        </div>

        <div className={styles.demo}>
          <strong>Protótipo — contas de demonstração</strong>
          <span>
            A senha de todas é <strong>{SENHA_DEMO}</strong>. Clique para preencher:
          </span>
          <div className={styles.demoContas}>
            {dados.abrigos.map((a) => (
              <button
                type="button"
                key={a.id}
                onClick={() => {
                  setEmail(a.email);
                  setSenha(SENHA_DEMO);
                  setErros({});
                }}
              >
                {a.nome}
              </button>
            ))}
          </div>
        </div>

        <Link to="/" className={styles.voltar}>
          <ArrowLeft size={15} aria-hidden="true" /> Voltar para a busca de animais
        </Link>
      </main>
    </div>
  );
}
