import { FORMATOS_FOTO, MAX_MB } from "../data/regras";

const LADO_MAXIMO = 900;

/**
 * Lê um arquivo de imagem enviado pelo usuário e devolve um data URL JPEG
 * reduzido, para que caiba na cota do localStorage do protótipo.
 */
export function lerImagemReduzida(arquivo) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, LADO_MAXIMO / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não foi possível ler a imagem."));
    };
    img.src = url;
  });
}

/** Processa o envio e diz, arquivo por arquivo, o que foi recusado e por quê (H30). */
export async function processarFotos(arquivos, vagas, maximo) {
  const novas = [];
  const recusadas = [];
  for (const arquivo of [...arquivos]) {
    const recusar = (motivo) => recusadas.push({ nome: arquivo.name, motivo });
    if (!FORMATOS_FOTO[arquivo.type]) recusar(`formato não aceito (use ${Object.values(FORMATOS_FOTO).join(", ")})`);
    else if (arquivo.size > MAX_MB * 1024 * 1024) recusar(`passa de ${MAX_MB} MB`);
    else if (novas.length >= vagas) recusar(`limite de ${maximo} fotos atingido`);
    else {
      try {
        novas.push(await lerImagemReduzida(arquivo));
      } catch {
        recusar("o arquivo não pôde ser lido");
      }
    }
  }
  return { novas, recusadas };
}
