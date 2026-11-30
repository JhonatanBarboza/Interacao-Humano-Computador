import { PawPrint } from "lucide-react";
import styles from "./Logo.module.css";

/** Marca do projeto — a mesma pata no cabeçalho, no login e no painel. */
export function Logo() {
  return (
    <span className={styles.logo} aria-hidden="true">
      <PawPrint size={22} />
    </span>
  );
}
