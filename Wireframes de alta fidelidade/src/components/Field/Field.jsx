import { Children, cloneElement, isValidElement } from "react";
import styles from "./Field.module.css";

/**
 * Rótulo + controle + dica/erro. O filho cujo `id` é igual a `htmlFor` recebe
 * `required`, `aria-invalid` e `aria-describedby` (A20). A validação continua a
 * cargo do formulário, que passa `error`.
 */
export function Field({ label, htmlFor, required = false, hint, error, children, className = "" }) {
  const idErro = error ? `${htmlFor}-erro` : undefined;
  const idDica = hint ? `${htmlFor}-dica` : undefined;
  const descricao = [idErro, idDica].filter(Boolean).join(" ") || undefined;

  const controles = Children.map(children, (filho) =>
    htmlFor && isValidElement(filho) && filho.props.id === htmlFor
      ? cloneElement(filho, {
          required: required || undefined,
          "aria-invalid": !!error,
          "aria-describedby": descricao,
        })
      : filho,
  );

  return (
    <div className={[styles.field, error ? styles.hasError : "", className].join(" ")}>
      {label && (
        <label htmlFor={htmlFor} className={styles.label}>
          {label}{" "}
          {required && (
            <span className={styles.req} aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {controles}
      {error && (
        <span id={idErro} className={styles.error}>
          {error}
        </span>
      )}
      {hint && (
        <span id={idDica} className={styles.hint}>
          {hint}
        </span>
      )}
    </div>
  );
}
