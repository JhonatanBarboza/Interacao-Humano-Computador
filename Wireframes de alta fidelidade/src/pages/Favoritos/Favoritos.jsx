import { Heart } from "lucide-react";
import { PageShell } from "../../components/PageShell/PageShell";
import { Panel } from "../../components/Panel/Panel";
import { AnimalGrid } from "../../components/AnimalGrid/AnimalGrid";
import { Button } from "../../components/Button/Button";
import { SectionTitle } from "../../components/SectionTitle/SectionTitle";
import { useFavorites } from "../../hooks/useFavorites";
import { useDados } from "../../data";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { ultimaBusca } from "../../hooks/ultimaBusca";
import styles from "./Favoritos.module.css";
import { useTitulo } from "../../hooks/useTitulo";

export function Favoritos() {
  useTitulo("Meus favoritos");
  const { favoritos } = useFavorites();
  const dados = useDados();
  const animais = dados.animais.filter((animal) => favoritos.includes(animal.id));
  // um de cada espécie primeiro, para a sugestão não ficar toda igual
  const disponiveis = dados.animais.filter((a) => a.status === "disponivel");
  const variados = [...new Map(disponiveis.map((a) => [a.especie, a])).values()];
  const sugestoes = [...new Set([...variados, ...disponiveis])].slice(0, 3);
  const indisponiveis = animais.filter((a) => a.status !== "disponivel").length;

  return (
    <PageShell>
      <main id="conteudo" tabIndex={-1} className="container">
        <Panel style={{ marginBottom: "var(--space-5)" }}>
          <SectionTitle
            as="h1"
            icon={Heart}
            title="Meus favoritos"
            subtitle={
              indisponiveis > 0
                ? `Atenção: ${indisponiveis === 1 ? "1 favorito mudou" : `${indisponiveis} favoritos mudaram`} de status — confira o selo em cada card.`
                : "Compare com calma os animais que chamaram sua atenção."
            }
          />
        </Panel>
        {animais.length > 0 ? (
          <AnimalGrid nivelTitulo="h2" animais={animais} />
        ) : (
          <>
            <EmptyState
              title="Você ainda não tem favoritos"
              description="Toque no coração de um animal para guardá-lo aqui."
              action={
                <div className={styles.atalhos}>
                  <Button to={{ pathname: "/", search: ultimaBusca() }}>Buscar animais</Button>
                  <Button to="/?especie=Cachorro" variant="secondary">
                    Ver cães
                  </Button>
                  <Button to="/?especie=Gato" variant="secondary">
                    Ver gatos
                  </Button>
                </div>
              }
            />
            {sugestoes.length > 0 && (
              <section className={styles.sugestoes} aria-labelledby="titulo-sugestoes">
                <h2 id="titulo-sugestoes">Animais para conhecer</h2>
                <AnimalGrid animais={sugestoes} />
              </section>
            )}
          </>
        )}
      </main>
    </PageShell>
  );
}
