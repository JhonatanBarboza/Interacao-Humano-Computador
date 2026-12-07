import { useParams } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Baby,
  Building2,
  Calendar,
  Check,
  ClipboardList,
  FileText,
  Heart,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  PawPrint,
  Phone,
  Scissors,
  Syringe,
  X,
} from "lucide-react";
import { IconeEspeciais, IconePorte, IconeTemperamento, iconeDaEspecie, iconeDoSexo } from "../../components/icones";
import { getAbrigoById, getAnimalById, linkTelefone, linkWhatsApp, useDados } from "../../data";
import { useFavorites } from "../../hooks/useFavorites";
import { PageShell } from "../../components/PageShell/PageShell";
import { Panel } from "../../components/Panel/Panel";
import { Button } from "../../components/Button/Button";
import { StatusBadge } from "../../components/StatusBadge/StatusBadge";
import { SectionTitle } from "../../components/SectionTitle/SectionTitle";
import { MapaAbrigos } from "../../components/MapaAbrigos/MapaAbrigos";
import { PaginaNaoEncontrada } from "../PaginaNaoEncontrada/PaginaNaoEncontrada";
import { Galeria } from "../../components/Galeria/Galeria";
import { Trilha } from "../../components/Navegacao/Trilha";
import { NovaAba } from "../../components/Navegacao/NovaAba";
import { useTitulo } from "../../hooks/useTitulo";
import styles from "./PerfilAnimal.module.css";

export function PerfilAnimal() {
  const { id } = useParams();
  const dados = useDados();
  const animal = getAnimalById(dados, id);
  useTitulo(animal?.nome ?? "Animal não encontrado");
  const { isFavorito, toggleFavorito } = useFavorites();

  if (!animal) return <PaginaNaoEncontrada />;

  const abrigo = getAbrigoById(dados, animal.abrigoId);
  const fotos = animal.fotos ?? [];
  const fav = isFavorito(animal.id);
  const adotado = animal.status === "adotado";
  const SexoIcon = iconeDoSexo(animal.sexo);
  const EspecieIcon = iconeDaEspecie(animal.especie);
  const requisitos = (abrigo.requisitos ?? "").split("\n").filter((r) => r.trim());

  const dadosObjetivos = [
    { label: "Espécie", value: animal.especie, icon: iconeDaEspecie(animal.especie), tone: "terracota" },
    { label: "Porte", value: animal.porte, icon: IconePorte, tone: "rosa" },
    { label: "Idade", value: animal.idade, icon: Calendar, tone: "laranja" },
    { label: "Sexo", value: animal.sexo, icon: SexoIcon, tone: "azul" },
  ];

  const saude = [
    { label: "Vacinado", ok: animal.vacinado, icon: Syringe },
    { label: "Castrado", ok: animal.castrado, icon: Scissors },
    { label: "Convive com crianças", ok: animal.compativelCriancas, icon: Baby },
    { label: "Convive com outros animais", ok: animal.compativelPets, icon: PawPrint },
  ];

  return (
    <PageShell>
      <main id="conteudo" tabIndex={-1} className="container">
        <Trilha atual={animal.nome} />

        <div className={styles.topGrid}>
          <Galeria key={animal.id} fotos={fotos} nome={animal.nome} semFoto={<EspecieIcon size={72} aria-hidden="true" />}>
            <button
              type="button"
              className={[styles.favBtn, fav ? styles.favBtnActive : ""].join(" ")}
              aria-label={fav ? `Remover ${animal.nome} dos favoritos` : `Adicionar ${animal.nome} aos favoritos`}
              aria-pressed={fav}
              title={fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
              onClick={() => toggleFavorito(animal)}
            >
              <Heart size={20} fill={fav ? "currentColor" : "none"} aria-hidden="true" />
            </button>
          </Galeria>

          <div className={styles.infoCol}>
            <Panel>
              <div className={styles.identidade}>
                <span className={styles.iconeCirculo} aria-hidden="true">
                  <PawPrint size={20} />
                </span>
                <h1 className={styles.nome}>{animal.nome}</h1>
              </div>
              <StatusBadge status={animal.status} variant="full" />
            </Panel>

            <Panel>
              <div className={styles.dadosGrid}>
                {dadosObjetivos.map((dado) => (
                  <div className={styles.dadoItem} key={dado.label}>
                    <span className={[styles.dadoIcon, styles[`tone-${dado.tone}`]].join(" ")} aria-hidden="true">
                      <dado.icon size={18} />
                    </span>
                    <div>
                      <div className={styles.dadoLabel}>{dado.label}</div>
                      <div className={styles.dadoValue}>{dado.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel>
              <SectionTitle icon={Activity} title="Saúde e temperamento" />
              <div className={styles.temperamento}>
                <IconeTemperamento size={18} aria-hidden="true" />
                <span>
                  Temperamento: <strong>{animal.temperamento || "não informado"}</strong>
                </span>
              </div>
              <ul className={styles.saudeLista}>
                {saude.map((item) => (
                  <li key={item.label} className={item.ok ? styles.saudeOk : styles.saudeNao}>
                    <item.icon size={16} aria-hidden="true" />
                    <span>{item.label}</span>
                    {item.ok ? <Check size={16} aria-label="sim" /> : <X size={16} aria-label="não" />}
                  </li>
                ))}
              </ul>
              {animal.necessidadesEspeciais && (
                <p className={styles.especiais}>
                  <IconeEspeciais size={16} aria-hidden="true" /> Tem necessidades especiais — veja os detalhes em “Sobre mim”.
                </p>
              )}
            </Panel>
          </div>
        </div>

        <Panel>
          <SectionTitle icon={FileText} title="Sobre mim" />
          <p className={styles.descricao}>{animal.descricao}</p>
        </Panel>

        {!adotado && requisitos.length > 0 && (
          <Panel>
            <SectionTitle
              icon={ClipboardList}
              title="Pré-requisitos para adoção"
              subtitle={`Exigidos pelo ${abrigo.nome}. Confira antes de entrar em contato.`}
            />
            <ul className={styles.requisitos}>
              {requisitos.map((r) => (
                <li key={r}>
                  <Check size={15} aria-hidden="true" /> {r}
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {animal.status === "em_processo" && (
          <p className={styles.avisoStatus} role="note">
            {animal.nome} já está em processo de adoção. Você ainda pode falar com o abrigo para entrar na lista de espera.
          </p>
        )}
        {adotado && (
          <p className={styles.avisoStatus} role="note">
            {animal.nome} já encontrou um lar! Que tal conhecer outros animais do {abrigo.nome}?
          </p>
        )}

        <div className={styles.acoes}>
          {adotado ? (
            <Button variant="primary" className={[styles.acaoBtn, styles.acaoFalar].join(" ")} to={`/abrigo/${abrigo.id}`}>
              Ver outros animais do abrigo <ArrowRight size={16} />
            </Button>
          ) : (
            <Button
              variant="primary"
              className={[styles.acaoBtn, styles.acaoFalar].join(" ")}
              href={linkWhatsApp(
                abrigo.telefone,
                `Olá! Vi o perfil de ${animal.nome} no Patas que Acolhem e tenho interesse em adotar.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={16} /> Falar com o abrigo pelo WhatsApp <NovaAba />
            </Button>
          )}
        </div>
        {!adotado && (
          <p className={styles.outrosContatos}>
            Prefere outro canal? <a href={linkTelefone(abrigo.telefone)}>Ligar para {abrigo.telefone}</a> ou{" "}
            <a href={`mailto:${abrigo.email}?subject=${encodeURIComponent(`Interesse em adotar ${animal.nome}`)}`}>enviar e-mail</a>.
          </p>
        )}

        <Panel>
          <SectionTitle icon={Building2} title="Onde estou" />

          <div className={styles.ondeEstou}>
            <div className={styles.abrigoInfo}>
              <span className={styles.abrigoAvatar} aria-hidden="true">
                <Home size={22} />
              </span>
              <div>
                <h3 className={styles.abrigoNome}>{abrigo.nome}</h3>
                <p className={styles.abrigoSlogan}>{abrigo.slogan}</p>
                <ul className={styles.abrigoContato}>
                  <li>
                    <MapPin size={15} aria-hidden="true" /> {abrigo.endereco} · {abrigo.cidade}
                  </li>
                  <li>
                    <Phone size={15} aria-hidden="true" /> <a href={linkTelefone(abrigo.telefone)}>{abrigo.telefone}</a>
                  </li>
                  <li>
                    <Mail size={15} aria-hidden="true" /> <a href={`mailto:${abrigo.email}`}>{abrigo.email}</a>
                  </li>
                </ul>
                <Button to={`/abrigo/${abrigo.id}`} variant="secondary" size="sm" className={styles.abrigoLink}>
                  Conhecer o abrigo <ArrowRight size={14} />
                </Button>
              </div>
            </div>

            <MapaAbrigos abrigos={[abrigo]} ativoId={abrigo.id} compacto />
          </div>
        </Panel>
      </main>
    </PageShell>
  );
}
