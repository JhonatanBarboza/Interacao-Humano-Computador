import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Megaphone, Newspaper, PawPrint } from "lucide-react";
import { TIPOS_POST, formatarData, getAbrigoById, useDados } from "../../data";
import { Dialogo } from "../Dialogo/Dialogo";
import { Button } from "../Button/Button";
import styles from "./PostList.module.css";

const TIPO_ICON = { resgate: PawPrint, evento: CalendarDays, campanha: Megaphone };

/**
 * Feed cronológico de resgates, campanhas e eventos. Na home mostra de
 * qual abrigo é cada post (`mostrarAbrigo`); na página institucional não.
 */
export function PostList({ posts, mostrarAbrigo = false, vazio = "Nenhuma publicação recente." }) {
  const dados = useDados();
  const [aberto, setAberto] = useState(null);

  if (!posts.length) return <p className={styles.vazio}>{vazio}</p>;

  const post = posts.find((p) => p.id === aberto);
  const abrigoDoAberto = post ? getAbrigoById(dados, post.abrigoId) : null;

  return (
    <>
      <ul className={styles.lista}>
        {posts.map((item) => {
          const Icon = TIPO_ICON[item.tipo] ?? Newspaper;
          const abrigo = mostrarAbrigo ? getAbrigoById(dados, item.abrigoId) : null;
          return (
            <li key={item.id} className={styles.item}>
              {item.fotos?.[0] ? (
                <img className={styles.foto} src={item.fotos[0]} alt="" />
              ) : (
                <span className={styles.tipoIcon} aria-hidden="true">
                  <Icon size={20} />
                </span>
              )}
              <div className={styles.corpo}>
                <div className={styles.meta}>
                  <span className={[styles.tipo, styles[item.tipo]].join(" ")}>{TIPOS_POST[item.tipo]}</span>
                  <time dateTime={item.data}>{formatarData(item.data)}</time>
                  {abrigo && (
                    <Link to={`/abrigo/${abrigo.id}`} className={styles.abrigo}>
                      {abrigo.nome}
                    </Link>
                  )}
                </div>
                <h3 className={styles.titulo}>{item.titulo}</h3>
                <p className={styles.descricao}>{item.descricao}</p>
                <button type="button" className={styles.detalhes} onClick={() => setAberto(item.id)}>
                  Ver detalhes<span className="sr-only"> de {item.titulo}</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {post && (
        <Dialogo titulo={post.titulo} onFechar={() => setAberto(null)}>
          <p className={styles.detalheMeta}>
            {TIPOS_POST[post.tipo]} · <time dateTime={post.data}>{formatarData(post.data)}</time>
            {abrigoDoAberto && ` · ${abrigoDoAberto.nome}`}
          </p>
          <p className={styles.detalheTexto}>{post.descricao}</p>
          {post.fotos?.length > 0 ? (
            <ul className={styles.detalheFotos}>
              {post.fotos.map((foto, i) => (
                <li key={i}>
                  <img src={foto} alt={`Foto ${i + 1} da publicação`} />
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.detalheMeta}>Esta publicação não tem fotos.</p>
          )}
          {mostrarAbrigo && abrigoDoAberto && (
            <Button to={`/abrigo/${abrigoDoAberto.id}`} variant="secondary" size="sm">
              Ver a página do abrigo
            </Button>
          )}
        </Dialogo>
      )}
    </>
  );
}
