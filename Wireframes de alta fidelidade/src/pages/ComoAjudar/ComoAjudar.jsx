import { HandCoins, Package, Users } from "lucide-react";
import { PageShell } from "../../components/PageShell/PageShell";
import { Panel } from "../../components/Panel/Panel";
import { Button } from "../../components/Button/Button";
import { SectionTitle } from "../../components/SectionTitle/SectionTitle";
import { IconeAjudar } from "../../components/icones";
import { useDados } from "../../data";
import { useTitulo } from "../../hooks/useTitulo";
import styles from "../Ajuda/Ajuda.module.css";

const FORMAS = [
  {
    id: "doacao",
    titulo: "Doação em dinheiro",
    icone: HandCoins,
    texto: "Ajuda com custos veterinários, ração e manutenção. A doação é feita no site da própria instituição.",
    detalhe: (a) => (a.linkDoacao ? "Recebe doações por um site próprio." : ""),
  },
  {
    id: "itens",
    titulo: "Doação de itens",
    icone: Package,
    texto: "Veja o que cada abrigo está aceitando e combine a entrega com ele.",
    detalhe: (a) => a.itensDoacao,
  },
  {
    id: "voluntariado",
    titulo: "Voluntariado",
    icone: Users,
    texto: "Doe tempo: cada abrigo tem atividades e horários próprios.",
    detalhe: (a) => a.voluntariado,
  },
];

/** Destino do botão "Quero Ajudar" (H17, A15). */
export function ComoAjudar() {
  useTitulo("Quero ajudar");
  const { abrigos } = useDados();

  return (
    <PageShell>
      <main id="conteudo" tabIndex={-1} className="container">
        <Panel>
          <SectionTitle as="h1" icon={IconeAjudar} title="Quero ajudar" subtitle="Escolha uma forma de ajuda e o abrigo que vai recebê-la." />
          <ul className={styles.atalhos}>
            {FORMAS.map((f) => (
              <li key={f.id}>
                <Button to={`#${f.id}`} variant="secondary" size="sm">
                  {f.titulo}
                </Button>
              </li>
            ))}
          </ul>
        </Panel>

        {FORMAS.map((forma) => {
          const lista = abrigos.filter((a) => forma.detalhe(a));
          return (
            <Panel key={forma.id} id={forma.id} className={styles.bloco}>
              <SectionTitle icon={forma.icone} title={forma.titulo} subtitle={forma.texto} />
              {lista.length === 0 ? (
                <p>Nenhum abrigo informou essa forma de ajuda por enquanto.</p>
              ) : (
                <ul className={styles.cartoes}>
                  {lista.map((a) => (
                    <li key={a.id} className={styles.cartao}>
                      <h3>{a.nome}</h3>
                      <p>{forma.detalhe(a)}</p>
                      <Button to={`/abrigo/${a.id}#ajudar`} variant="secondary" size="sm">
                        Como ajudar<span className="sr-only"> o {a.nome}</span>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          );
        })}
      </main>
    </PageShell>
  );
}
