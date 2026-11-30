/**
 * Ponto de foco de cada foto de demonstração no recorte 4:3 do card (H1, H31) e
 * no quadro 1:1 da galeria. `inteira` mostra a foto sem recorte, sobre fundo
 * neutro, para as que perderiam parte do animal. A chave é o caminho do
 * arquivo, então cadastros salvos por versões antigas também se beneficiam.
 * Fotos enviadas pela instituição aparecem inteiras no card e centralizadas na galeria.
 */
const FOTOS = {
  "/animais/thor/foto1.png": { inteira: true, galeria: "50% 10%" },
  "/animais/luna/foto1.png": { posicao: "50% 12%" },
  "/animais/bento/foto1.png": { posicao: "50% 40%" },
  "/animais/bento/foto2.png": { posicao: "50% 45%" },
  "/animais/bento/foto3.png": { inteira: true },
  "/animais/mia/foto1.png": { posicao: "50% 70%" },
  "/animais/toby/foto1.png": { posicao: "50% 75%" },
  "/animais/toby/foto2.png": { posicao: "50% 60%" },
  "/animais/toby/foto3.png": { inteira: true },
  "/animais/nina/foto1.png": { posicao: "50% 45%" },
  "/animais/mel/foto1.png": { posicao: "50% 40%" },
  "/animais/gaia/foto1.png": { posicao: "50% 15%" },
  "/animais/pit/foto1.png": { posicao: "50% 10%" },
};

export function estiloDoCard(foto) {
  // sem ponto de foco conhecido (foto enviada pela instituição), não há recorte seguro
  const f = FOTOS[foto] ?? { inteira: true };
  return { objectFit: f.inteira ? "contain" : "cover", objectPosition: f.posicao ?? "50% 50%" };
}

export function estiloDaGaleria(foto) {
  const f = FOTOS[foto] ?? {};
  return { objectPosition: f.galeria ?? f.posicao ?? "50% 50%" };
}
