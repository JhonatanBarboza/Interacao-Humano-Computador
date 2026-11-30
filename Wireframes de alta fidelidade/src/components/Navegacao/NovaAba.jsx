import { ExternalLink } from "lucide-react";

/** Marca um link que abre em nova aba: ícone visível + texto para leitor de tela (A25). */
export function NovaAba() {
  return (
    <>
      <ExternalLink size={14} aria-hidden="true" />
      <span className="sr-only"> (abre em nova aba)</span>
    </>
  );
}
