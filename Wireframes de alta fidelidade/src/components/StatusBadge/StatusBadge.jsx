import { CircleCheck, Clock, House } from "lucide-react";
import { STATUS_BADGE_TONE, STATUS_LABEL } from "../../data";
import styles from "./StatusBadge.module.css";

const ICONE = { disponivel: CircleCheck, em_processo: Clock, adotado: House };

const SHORT_LABEL = {
  disponivel: "Para adoção",
  em_processo: "Em processo",
  adotado: "Adotado",
};

/**
 * Selo de status de adoção. `variant="full"` usa o rótulo completo
 * (perfil do animal); `variant="short"` (padrão) usa o rótulo curto
 * usado nos cards de listagem.
 */
export function StatusBadge({ status, variant = "short", withDot = false }) {
  const tone = STATUS_BADGE_TONE[status];
  const label = variant === "full" ? STATUS_LABEL[status] : SHORT_LABEL[status];

  const Icone = ICONE[status] ?? CircleCheck;

  return (
    <span className={[styles.badge, styles[tone]].join(" ")}>
      {withDot ? <span className={[styles.dot, styles[`dot-${tone}`]].join(" ")} /> : <Icone size={14} aria-hidden="true" />} {label}
    </span>
  );
}
