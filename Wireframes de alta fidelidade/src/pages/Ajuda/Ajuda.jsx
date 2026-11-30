import { CircleHelp, LifeBuoy, ListOrdered } from "lucide-react";
import { PageShell } from "../../components/PageShell/PageShell";
import { Panel } from "../../components/Panel/Panel";
import { Button } from "../../components/Button/Button";
import { SectionTitle } from "../../components/SectionTitle/SectionTitle";
import { AVISO_SUPORTE, EMAIL_SUPORTE } from "../../data/suporte";
import { useTitulo } from "../../hooks/useTitulo";
import styles from "./Ajuda.module.css";

const ETAPAS = [
  ["Encontre um animal", "Use a busca e os filtros e abra o perfil em “Ver mais”."],
  ["Confira os pré-requisitos", "Cada abrigo define os seus. Eles aparecem no perfil do animal."],
  ["Fale com o abrigo", "Pelo WhatsApp, telefone ou e-mail. A conversa é direto com a instituição."],
  ["Combine os próximos passos", "A avaliação, a visita e a entrega do animal são definidas pelo abrigo."],
];

const PERGUNTAS = [
  [
    "O que significa “Em processo”?",
    "O abrigo já está conduzindo a adoção desse animal com alguém, mas ela ainda não foi concluída. Você pode falar com o abrigo para entrar na lista de espera.",
  ],
  ["O que significam “Para adoção” e “Adotado”?", "“Para adoção” indica que o animal está disponível. “Adotado” indica que ele já tem um lar e não aparece na busca."],
  ["A plataforma cobra ou recebe pagamentos?", "Não. A plataforma só divulga os animais. Doações são feitas no site de cada instituição."],
  ["Como a distância é calculada?", "É uma distância aproximada, com valores fixos de demonstração, a partir da cidade escolhida em “Estou em”. O site não usa sua localização."],
  ["Preciso criar uma conta para adotar ou favoritar?", "Não. Os favoritos ficam guardados apenas neste navegador."],
];

/** Como funciona a adoção e dúvidas frequentes (H19). */
export function Ajuda() {
  useTitulo("Como funciona a adoção");

  return (
    <PageShell>
      <main id="conteudo" tabIndex={-1} className="container">
        <Panel>
          <SectionTitle as="h1" icon={ListOrdered} title="Como funciona a adoção" subtitle="Texto de demonstração do protótipo." />
          <ol className={styles.etapas}>
            {ETAPAS.map(([titulo, texto]) => (
              <li key={titulo}>
                <strong>{titulo}.</strong> {texto}
              </li>
            ))}
          </ol>
          <Button to="/">Buscar animais</Button>
        </Panel>

        <Panel className={styles.bloco} id="duvidas">
          <SectionTitle icon={CircleHelp} title="Dúvidas frequentes" />
          {PERGUNTAS.map(([pergunta, resposta]) => (
            <div key={pergunta} className={styles.pergunta}>
              <h3>{pergunta}</h3>
              <p>{resposta}</p>
            </div>
          ))}
        </Panel>

        <Panel className={styles.bloco} id="suporte">
          <SectionTitle icon={LifeBuoy} title="Suporte" />
          <p>
            Problema no site? Escreva para <strong>{EMAIL_SUPORTE}</strong> ({AVISO_SUPORTE}).
          </p>
          <p>Para dúvidas sobre um animal ou uma adoção, fale com o abrigo responsável.</p>
          <Button to="/abrigos" variant="secondary" size="sm">
            Ver abrigos
          </Button>
        </Panel>
      </main>
    </PageShell>
  );
}
