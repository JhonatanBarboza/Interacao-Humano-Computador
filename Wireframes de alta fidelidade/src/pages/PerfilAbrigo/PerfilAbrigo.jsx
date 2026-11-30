import { useCallback, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Trilha } from "../../components/Navegacao/Trilha";
import {
  ArrowRight,
  AtSign,
  BarChart3,
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  HandCoins,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  Newspaper,
  Package,
  PawPrint,
  Phone,
  Users,
} from "lucide-react";
import { PageShell } from "../../components/PageShell/PageShell";
import { Panel } from "../../components/Panel/Panel";
import { Button } from "../../components/Button/Button";
import { AnimalCard } from "../../components/AnimalCard/AnimalCard";
import { SectionTitle } from "../../components/SectionTitle/SectionTitle";
import { PostList } from "../../components/PostList/PostList";
import { MapaAbrigos } from "../../components/MapaAbrigos/MapaAbrigos";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { getAbrigoById, getAnimaisPorAbrigo, getPosts, linkTelefone, linkWhatsApp, useDados } from "../../data";
import { PaginaNaoEncontrada } from "../PaginaNaoEncontrada/PaginaNaoEncontrada";
import { IconeAjudar } from "../../components/icones";
import { NovaAba } from "../../components/Navegacao/NovaAba";
import { useTitulo } from "../../hooks/useTitulo";
import styles from "./PerfilAbrigo.module.css";

export function PerfilAbrigo() {
  const { id } = useParams();
  const dados = useDados();
  const carrossel = useRef(null);
  const [temRolagem, setTemRolagem] = useState(false);
  // H14: as setas só aparecem quando há o que rolar
  const medirCarrossel = useCallback((el) => {
    carrossel.current = el;
    if (!el) return undefined;
    const medir = () => setTemRolagem(el.scrollWidth > el.clientWidth + 1);
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    [...el.children].forEach((filho) => observador.observe(filho));
    medir();
    return () => {
      observador.disconnect();
      carrossel.current = null;
    };
  }, []);
  const abrigo = getAbrigoById(dados, id);
  useTitulo(abrigo?.nome ?? "Abrigo não encontrado");

  if (!abrigo) return <PaginaNaoEncontrada />;

  const animais = getAnimaisPorAbrigo(dados, abrigo.id);
  const disponiveis = animais.filter((a) => a.status !== "adotado");
  const adotados = animais.filter((a) => a.status === "adotado");
  const posts = getPosts(dados, abrigo.id);
  const requisitos = (abrigo.requisitos ?? "").split("\n").filter((r) => r.trim());

  function rolar(direcao) {
    const el = carrossel.current;
    const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollBy({ left: direcao * el.clientWidth * 0.8, behavior: semMovimento ? "auto" : "smooth" });
  }

  const impacto = [
    { valor: abrigo.impacto.resgatados, label: "Animais resgatados", icon: PawPrint },
    { valor: abrigo.impacto.adocoes, label: "Adoções realizadas", icon: Home },
    { valor: abrigo.impacto.voluntarios, label: "Voluntários ativos", icon: Users },
  ];

  return (
    <PageShell>
      <main id="conteudo" tabIndex={-1} className="container">
        <Trilha atual={abrigo.nome} meio={[{ to: "/abrigos", texto: "Abrigos" }]} />

        <section className={styles.hero}>
          <span className={styles.heroIcon} aria-hidden="true">
            <Home size={44} />
          </span>
          <div>
            <h1 className={styles.heroNome}>{abrigo.nome}</h1>
            <p className={styles.heroLocal}>
              <MapPin size={16} aria-hidden="true" /> {abrigo.cidade}
            </p>
            <p className={styles.heroSlogan}>{abrigo.slogan}</p>
          </div>
        </section>

        <div className={styles.empilhado}>
          <Panel>
            <SectionTitle icon={Building2} title="Sobre a instituição" />
            <p className={styles.texto}>{abrigo.sobre}</p>
            <ul className={styles.contatos}>
              <li>
                <MapPin size={15} aria-hidden="true" /> {abrigo.endereco}
              </li>
              <li>
                <Phone size={15} aria-hidden="true" /> <a href={linkTelefone(abrigo.telefone)}>{abrigo.telefone}</a>
              </li>
              <li>
                <MessageCircle size={15} aria-hidden="true" />{" "}
                <a href={linkWhatsApp(abrigo.telefone)} target="_blank" rel="noopener noreferrer">
                  WhatsApp <NovaAba />
                </a>
              </li>
              <li>
                <Mail size={15} aria-hidden="true" /> <a href={`mailto:${abrigo.email}`}>{abrigo.email}</a>
              </li>
              {abrigo.instagram && (
                <li>
                  <AtSign size={15} aria-hidden="true" />{" "}
                  <a href={`https://instagram.com/${abrigo.instagram}`} target="_blank" rel="noopener noreferrer">
                    Instagram: @{abrigo.instagram} <NovaAba />
                  </a>
                </li>
              )}
            </ul>
          </Panel>

          <Panel id="ajudar">
            <SectionTitle icon={IconeAjudar} title="Como ajudar" subtitle="Sua ajuda faz toda a diferença!" />
            <ul className={styles.ajudaLista}>
              <li>
                <span className={styles.ajudaIcon} aria-hidden="true">
                  <HandCoins size={18} />
                </span>
                <div>
                  <h3>Doação em dinheiro</h3>
                  <p>Ajude com custos veterinários, ração e manutenção do abrigo.</p>
                </div>
              </li>
              {abrigo.itensDoacao && (
                <li>
                  <span className={styles.ajudaIcon} aria-hidden="true">
                    <Package size={18} />
                  </span>
                  <div>
                    <h3>Doação de itens</h3>
                    <p>{abrigo.itensDoacao}</p>
                  </div>
                </li>
              )}
              {abrigo.voluntariado && (
                <li>
                  <span className={styles.ajudaIcon} aria-hidden="true">
                    <Users size={18} />
                  </span>
                  <div>
                    <h3>Voluntariado</h3>
                    <p>{abrigo.voluntariado}</p>
                  </div>
                </li>
              )}
            </ul>
            <div className={styles.ajudaAcoes}>
              {abrigo.linkDoacao && (
                <Button href={abrigo.linkDoacao} target="_blank" rel="noopener noreferrer" block>
                  <HandCoins size={16} aria-hidden="true" /> Quero doar <NovaAba />
                </Button>
              )}
              <Button href={linkWhatsApp(abrigo.telefone)} target="_blank" rel="noopener noreferrer" variant="secondary" block>
                <MessageCircle size={16} /> Quero ser voluntário <NovaAba />
              </Button>
            </div>
            <p className={styles.nota}>A doação é feita no site da própria instituição.</p>
          </Panel>
        </div>

        <Panel className={styles.bloco} id="localizacao">
          <SectionTitle icon={MapPin} title="Onde fica" subtitle={`${abrigo.endereco} · ${abrigo.cidade}`} />
          <MapaAbrigos abrigos={[abrigo]} ativoId={abrigo.id} compacto />
          <p className={styles.nota}>Mapa ilustrativo do protótipo.</p>
        </Panel>

        <Panel className={styles.bloco}>
          <SectionTitle
            icon={PawPrint}
            title="Animais deste abrigo"
            subtitle="Conheça os animais que estão em busca de um lar"
            action={
              disponiveis.length > 0 && (
                <Button to={`/?abrigo=${abrigo.id}`} variant="secondary" size="sm">
                  Ver todos na busca <ArrowRight size={14} />
                </Button>
              )
            }
          />
          {disponiveis.length === 0 ? (
            <EmptyState title="Nenhum animal disponível no momento" description="Volte em breve ou ajude o abrigo de outras formas." />
          ) : (
            <div className={styles.carrosselWrap}>
              {temRolagem && (
                <button type="button" className={[styles.seta, styles.setaEsq].join(" ")} aria-label="Animais anteriores" onClick={() => rolar(-1)}>
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
              )}
              <div className={styles.carrossel} ref={medirCarrossel} key={disponiveis.length}>
                {disponiveis.map((animal) => (
                  <div className={styles.slide} key={animal.id}>
                    <AnimalCard animal={animal} />
                  </div>
                ))}
              </div>
              {temRolagem && (
                <button type="button" className={[styles.seta, styles.setaDir].join(" ")} aria-label="Próximos animais" onClick={() => rolar(1)}>
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {adotados.length > 0 && (
            <div className={styles.adotados}>
              <h3>Já encontraram um lar</h3>
              <ul>
                {adotados.map((a) => (
                  <li key={a.id}>
                    <Link to={`/animal/${a.id}`}>
                      {a.fotos?.[0] ? <img src={a.fotos[0]} alt="" /> : <PawPrint size={18} aria-hidden="true" />}
                      {a.nome}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>

        {requisitos.length > 0 && (
          <Panel className={styles.bloco}>
            <SectionTitle icon={ClipboardList} title="Pré-requisitos para adoção" />
            <ul className={styles.requisitos}>
              {requisitos.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </Panel>
        )}

        <div className={[styles.empilhado, styles.bloco].join(" ")}>
          <Panel>
            <SectionTitle icon={Newspaper} title="Últimos resgates e eventos" />
            <PostList posts={posts.slice(0, 3)} />
          </Panel>
          <Panel>
            <SectionTitle icon={BarChart3} title="Nosso impacto" />
            <div className={styles.impacto}>
              {impacto.map((item) => (
                <div key={item.label} className={styles.impactoBox}>
                  <item.icon size={22} aria-hidden="true" />
                  <strong>{item.valor}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </main>
    </PageShell>
  );
}
