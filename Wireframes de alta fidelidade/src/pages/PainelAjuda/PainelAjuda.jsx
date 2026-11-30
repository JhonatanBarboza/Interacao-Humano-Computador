import { PainelShell } from "../../components/PainelShell/PainelShell";
import { PainelCabecalho } from "../../components/PainelShell/PainelCabecalho";
import { FORMATOS_FOTO, MAX_DESCRICAO, MAX_FOTOS_ANIMAL, MAX_FOTOS_POST, MAX_MB, MIN_DESCRICAO, MIN_FOTOS } from "../../data/regras";
import { FAIXAS_ETARIAS } from "../../data";
import { AVISO_SUPORTE, EMAIL_SUPORTE } from "../../data/suporte";
import { useTitulo } from "../../hooks/useTitulo";
import styles from "./PainelAjuda.module.css";

function Conteudo() {
  useTitulo("Ajuda do painel");
  return (
    <>
      <PainelCabecalho titulo="Ajuda" descricao="Regras de cadastro, formatos aceitos e suporte." />

      <section className={styles.secao}>
        <h2>Quando um cadastro está completo</h2>
        <ul>
          <li>Pelo menos {MIN_FOTOS} foto.</li>
          <li>
            Descrição com no mínimo {MIN_DESCRICAO} e no máximo {MAX_DESCRICAO} caracteres.
          </li>
        </ul>
        <p>
          Cadastros antigos que não cumprem a regra aparecem como “Cadastro incompleto”, com o motivo. Em “Meus animais”, use o filtro
          “Incompletos” para encontrá-los.
        </p>
      </section>

      <section className={styles.secao}>
        <h2>Fotos aceitas</h2>
        <ul>
          <li>Formatos: {Object.values(FORMATOS_FOTO).join(", ")}.</li>
          <li>Tamanho: até {MAX_MB} MB por arquivo.</li>
          <li>
            Quantidade: até {MAX_FOTOS_ANIMAL} por animal e {MAX_FOTOS_POST} por publicação.
          </li>
          <li>Prefira o animal inteiro e centralizado. A foto principal aparece no card da busca.</li>
        </ul>
      </section>

      <section className={styles.secao}>
        <h2>Idade e filtros</h2>
        <p>Informe um número e a unidade (dias, semanas, meses ou anos). A busca usa estas faixas:</p>
        <ul>
          {FAIXAS_ETARIAS.map((f) => (
            <li key={f.valor}>
              {f.label}: {f.detalhe}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.secao}>
        <h2>Status</h2>
        <ul>
          <li>Disponível: aparece na busca como “Para adoção”.</li>
          <li>Em processo: continua na busca; interessados podem pedir lista de espera.</li>
          <li>Adotado: sai da busca e vai para “Já encontraram um lar”.</li>
        </ul>
      </section>

      <section className={styles.secao}>
        <h2>Suporte</h2>
        <p>
          Escreva para <strong>{EMAIL_SUPORTE}</strong> ({AVISO_SUPORTE}).
        </p>
        <p>Neste protótipo, os dados ficam apenas neste navegador.</p>
      </section>
    </>
  );
}

export function PainelAjuda() {
  return <PainelShell>{() => <Conteudo />}</PainelShell>;
}
