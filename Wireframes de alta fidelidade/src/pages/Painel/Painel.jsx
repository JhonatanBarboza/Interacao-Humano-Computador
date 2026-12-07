import { ArrowRight, Megaphone, PawPrint, Plus, RefreshCw, RotateCcw, TriangleAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { PainelShell } from "../../components/PainelShell/PainelShell";
import { PainelCabecalho } from "../../components/PainelShell/PainelCabecalho";
import { Button } from "../../components/Button/Button";
import { cadastroIncompleto, getAnimaisPorAbrigo, pendencias, restaurarDadosIniciais, useDados } from "../../data";
import { useTitulo } from "../../hooks/useTitulo";
import { avisar } from "../../hooks/avisos";
import { confirmar } from "../../hooks/confirmar";
import styles from "./Painel.module.css";

export function Painel() {
  useTitulo("Painel da instituição");
  const dados = useDados();

  return (
    <PainelShell>
      {(abrigo) => {
        const animais = getAnimaisPorAbrigo(dados, abrigo.id);
        const incompletos = animais.filter(cadastroIncompleto);
        const stats = [
          { valor: animais.length, label: "animais cadastrados" },
          { valor: animais.filter((a) => a.status === "disponivel").length, label: "disponíveis para adoção" },
          { valor: animais.filter((a) => a.status === "em_processo").length, label: "em processo de adoção" },
          { valor: animais.filter((a) => a.status === "adotado").length, label: "adotados" },
        ];

        return (
          <>
            <PainelCabecalho titulo={`Olá, ${abrigo.nome}!`} descricao="O que você quer fazer hoje?" />

            <div className={styles.acoes}>
              <Link to="/painel/cadastro" className={[styles.acao, styles.acaoPrincipal].join(" ")}>
                <Plus size={26} aria-hidden="true" />
                <strong>Cadastrar animal</strong>
                <span>Nome, fotos e descrição em poucos minutos.</span>
              </Link>
              <Link to="/painel/animais" className={styles.acao}>
                <RefreshCw size={26} aria-hidden="true" />
                <strong>Atualizar status</strong>
                <span>Marque como adotado direto na lista, sem abrir o formulário.</span>
              </Link>
              <Link to="/painel/posts" className={styles.acao}>
                <Megaphone size={26} aria-hidden="true" />
                <strong>Publicar resgate ou evento</strong>
                <span>Aparece no feed da plataforma e na sua página.</span>
              </Link>
            </div>

            <div className={styles.stats}>
              {stats.map((s) => (
                <div key={s.label} className={styles.stat}>
                  <strong>{s.valor}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>

            <section className={styles.atencao}>
              <h2>
                <TriangleAlert size={18} aria-hidden="true" /> Cadastros que precisam de atenção
              </h2>
              {incompletos.length === 0 ? (
                <p className={styles.tudoCerto}>Todos os cadastros estão completos. Ótimo trabalho!</p>
              ) : (
                <ul>
                  {incompletos.map((a) => (
                    <li key={a.id}>
                      <PawPrint size={16} aria-hidden="true" />
                      <span>
                        <strong>{a.nome}</strong> — {pendencias(a).map((p) => p.texto).join("; ")}
                      </span>
                      <Button to={`/painel/animais/${a.id}/editar#${pendencias(a)[0].campo}`} variant="secondary" size="sm">
                        Completar <ArrowRight size={14} />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className={styles.rodape}>
              <button
                type="button"
                className={styles.restaurar}
                onClick={async () => {
                  const ok = await confirmar({
                    titulo: "Restaurar os dados de demonstração?",
                    mensagem: "Todas as alterações feitas no protótipo serão perdidas.",
                    rotuloConfirmar: "Restaurar",
                  });
                  if (!ok) return;
                  restaurarDadosIniciais();
                  avisar({ mensagem: "Dados de demonstração restaurados." });
                }}
              >
                <RotateCcw size={13} /> Restaurar dados de demonstração
              </button>
            </div>
          </>
        );
      }}
    </PainelShell>
  );
}
