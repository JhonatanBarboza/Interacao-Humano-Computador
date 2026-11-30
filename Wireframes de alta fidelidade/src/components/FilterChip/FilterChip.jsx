import { Check } from "lucide-react";
import styles from "./FilterChip.module.css";

/**
 * Chip clicável dos grupos de filtro. `multiplo` desenha uma caixa de marcação e
 * `exclusivo` um marcador redondo, para diferenciar os dois tipos (H4).
 */
export function FilterChip({ selected = false, multiplo = false, exclusivo = false, onClick, children }) {
  return (
    <button
      type="button"
      className={[styles.chip, multiplo ? styles.multiplo : "", selected ? styles.selected : ""].join(" ")}
      aria-pressed={selected}
      onClick={onClick}
    >
      {multiplo && (
        <span className={styles.caixa} aria-hidden="true">
          {selected && <Check size={12} strokeWidth={3.5} />}
        </span>
      )}
      {exclusivo && <span className={styles.bolinha} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}
