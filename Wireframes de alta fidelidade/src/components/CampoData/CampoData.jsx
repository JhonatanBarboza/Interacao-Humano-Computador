import { mascararData } from "../../utils/formatos";

/**
 * Data em texto com máscara DD/MM/AAAA. O `<input type="date">` segue o idioma
 * do navegador e mostrava MM/DD/AAAA em navegadores em inglês (H32).
 */
export function CampoData({ onChange, ...rest }) {
  return (
    <input
      {...rest}
      type="text"
      inputMode="numeric"
      maxLength={10}
      placeholder="DD/MM/AAAA"
      onChange={(e) => onChange(mascararData(e.target.value))}
    />
  );
}
