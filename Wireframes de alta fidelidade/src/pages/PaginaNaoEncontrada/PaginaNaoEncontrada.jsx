import { PageShell } from "../../components/PageShell/PageShell";
import { Panel } from "../../components/Panel/Panel";
import { Button } from "../../components/Button/Button";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { ultimaBusca } from "../../hooks/ultimaBusca";
import { useTitulo } from "../../hooks/useTitulo";

export function PaginaNaoEncontrada() {
  useTitulo("Página não encontrada");
  return (
    <PageShell>
      <main id="conteudo" tabIndex={-1} className="container">
        <Panel>
          <EmptyState
            nivel="h1"
            title="Página não encontrada"
            description="O endereço acessado não existe ou o animal já não está mais disponível."
            action={<Button to={{ pathname: "/", search: ultimaBusca() }}>Voltar para o início</Button>}
          />
        </Panel>
      </main>
    </PageShell>
  );
}
