import { useCallback, useEffect, useState } from "react";
import { avisar } from "./avisos";

const FAVORITOS_KEY = "patas-que-acolhem:favoritos";

function readFavorites() {
  try {
    const lista = JSON.parse(localStorage.getItem(FAVORITOS_KEY) ?? "[]");
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

function gravar(lista) {
  try {
    localStorage.setItem(FAVORITOS_KEY, JSON.stringify(lista));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event("favoritos:change"));
  return true;
}

/** Devolve um favorito removido à mesma posição da lista. */
function restaurar(animalId, posicao) {
  const lista = readFavorites().filter((id) => id !== animalId);
  lista.splice(posicao, 0, animalId);
  gravar(lista);
}

/**
 * Favoritos persistidos em localStorage e sincronizados entre instâncias
 * do hook via evento customizado (necessário porque o evento nativo
 * "storage" só dispara em outras abas, não na mesma aba).
 */
export function useFavorites() {
  const [favoritos, setFavoritos] = useState(readFavorites);

  useEffect(() => {
    const sync = () => setFavoritos(readFavorites());
    window.addEventListener("favoritos:change", sync);
    return () => window.removeEventListener("favoritos:change", sync);
  }, []);

  const isFavorito = useCallback((animalId) => favoritos.includes(animalId), [favoritos]);

  /** Adiciona ou remove, sempre com aviso; a remoção pode ser desfeita (H16). */
  const toggleFavorito = useCallback((animal) => {
    const atuais = readFavorites();
    const posicao = atuais.indexOf(animal.id);
    if (posicao >= 0) atuais.splice(posicao, 1);
    else atuais.push(animal.id);

    if (!gravar(atuais)) {
      avisar({ mensagem: "Não foi possível salvar os favoritos neste navegador.", erro: true });
    } else if (posicao >= 0) {
      avisar({
        mensagem: `${animal.nome} saiu dos favoritos.`,
        acao: { label: "Desfazer", onClick: () => restaurar(animal.id, posicao) },
      });
    } else {
      avisar({ mensagem: `${animal.nome} foi adicionado aos favoritos.` });
    }
  }, []);

  return { favoritos, isFavorito, toggleFavorito };
}
