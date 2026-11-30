import { usePedidoDeConfirmacao } from "../../hooks/confirmar";
import { Dialogo } from "../Dialogo/Dialogo";
import { Button } from "../Button/Button";
import styles from "./Confirmacao.module.css";

export function Confirmacao() {
  const pedido = usePedidoDeConfirmacao();
  if (!pedido) return null;

  return (
    <Dialogo titulo={pedido.titulo} onFechar={() => pedido.resolver(false)}>
      <p>{pedido.mensagem}</p>
      <div className={styles.acoes}>
        {/* o foco começa na opção que não perde nada */}
        <Button variant="secondary" data-foco-inicial onClick={() => pedido.resolver(false)}>
          {pedido.rotuloCancelar}
        </Button>
        <Button onClick={() => pedido.resolver(true)}>{pedido.rotuloConfirmar}</Button>
      </div>
    </Dialogo>
  );
}
