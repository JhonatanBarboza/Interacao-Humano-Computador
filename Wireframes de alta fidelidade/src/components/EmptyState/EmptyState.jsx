import { PawPrint } from "lucide-react";
import styles from "./EmptyState.module.css";

export function EmptyState({ icon = <PawPrint />, title, description, action, nivel: Titulo = "h2" }) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon}>{icon}</span>
      <Titulo className={styles.titulo}>{title}</Titulo>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
