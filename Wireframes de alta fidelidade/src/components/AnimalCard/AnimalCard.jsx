import { ArrowRight, Heart, MapPin } from "lucide-react";
import { IconePorte, IconeTemperamento, iconeDaEspecie, iconeDoSexo } from "../icones";
import { getAbrigoById, useDados } from "../../data";
import { useFavorites } from "../../hooks/useFavorites";
import { StatusBadge } from "../StatusBadge/StatusBadge";
import { Chip } from "../Chip/Chip";
import { Button } from "../Button/Button";
import styles from "./AnimalCard.module.css";

export function AnimalCard({ animal, nivel: Titulo = "h3" }) {
  const dados = useDados();
  const abrigo = getAbrigoById(dados, animal.abrigoId);
  const { isFavorito, toggleFavorito } = useFavorites();
  const fav = isFavorito(animal.id);
  const EspecieIcon = iconeDaEspecie(animal.especie);
  const SexoIcon = iconeDoSexo(animal.sexo);
  const foto = animal.fotos?.[0];

  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        {foto ? (
          <img src={foto} alt={`Foto de ${animal.nome}`} loading="lazy" />
        ) : (
          <EspecieIcon className={styles.especieIcon} aria-hidden="true" />
        )}
        <div className={styles.statusOverlay}>
          <StatusBadge status={animal.status} />
        </div>
        <button
          type="button"
          className={[styles.favBtn, fav ? styles.favActive : ""].join(" ")}
          aria-label={fav ? `Remover ${animal.nome} dos favoritos` : `Favoritar ${animal.nome}`}
          aria-pressed={fav}
          title={fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          onClick={(e) => {
            e.preventDefault();
            toggleFavorito(animal.id);
          }}
        >
          <Heart size={18} fill={fav ? "currentColor" : "none"} />
        </button>
      </div>

      <div className={styles.body}>
        <Titulo className={styles.name}>{animal.nome}</Titulo>
        <div className={styles.meta}>
          <Chip>
            <EspecieIcon size={12} /> {animal.especie}
          </Chip>
          <Chip>
            <SexoIcon size={12} /> {animal.idade}
          </Chip>
          <Chip>
            <IconePorte size={14} aria-hidden="true" /> {animal.porte}
          </Chip>
          {animal.temperamento && (
            <Chip accent>
              <IconeTemperamento size={14} aria-hidden="true" /> {animal.temperamento}
            </Chip>
          )}
        </div>
        <p className={styles.desc}>{animal.resumo}</p>
        <div className={styles.footer}>
          <span className={styles.local}>
            <MapPin size={13} /> {abrigo ? `${abrigo.nome} · ${abrigo.cidade.replace(/ - [A-Z]{2}$/, "")}` : "—"}
          </span>
          <Button to={`/animal/${animal.id}`} variant="secondary" size="sm" aria-label={`Ver mais sobre ${animal.nome}`}>
            Ver mais <ArrowRight size={14} />
          </Button>
        </div>
      </div>
    </article>
  );
}
