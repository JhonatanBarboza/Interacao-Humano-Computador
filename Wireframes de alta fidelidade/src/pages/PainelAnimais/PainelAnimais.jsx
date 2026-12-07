import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, ExternalLink, Pencil, PawPrint, Plus, Search, Trash2, TriangleAlert } from "lucide-react";
import { PainelShell } from "../../components/PainelShell/PainelShell";
import { PainelCabecalho } from "../../components/PainelShell/PainelCabecalho";
import { Button } from "../../components/Button/Button";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { avisar } from "../../hooks/avisos";
import { controlClass } from "../../components/Field/controlClass";
import {
  STATUS_LABEL,
  alterarStatusAnimal,
  cadastroIncompleto,
  excluirAnimal,
  getAnimaisPorAbrigo,
  pendencias,
  salvarAnimal,
  useDados,
} from "../../data";
import { useTitulo } from "../../hooks/useTitulo";
import styles from "./PainelAnimais.module.css";

const STATUS_OPCOES = ["disponivel", "em_processo", "adotado"];
const STATUS_CURTO = { disponivel: "Disponível", em_processo: "Em processo", adotado: "Adotado" };

function ListaAnimais({ abrigo }) {
  useTitulo("Meus animais");
  const dados = useDados();
  const navigate = useNavigate();
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");

  const todos = getAnimaisPorAbrigo(dados, abrigo.id);
  const incompletos = todos.filter(cadastroIncompleto);
  const doFiltro = (a) =>
    !filtroStatus || (filtroStatus === "incompletos" ? cadastroIncompleto(a) : a.status === filtroStatus);
  const animais = todos.filter((a) => doFiltro(a) && a.nome.toLowerCase().includes(busca.trim().toLowerCase()));
  const falhou = () => avisar({ mensagem: "Não foi possível salvar: o armazenamento do navegador está cheio.", erro: true });

  function mudarStatus(animal, novo) {
    const anterior = animal.status;
    if (!alterarStatusAnimal(animal.id, novo)) return falhou();
    avisar({
      mensagem: `${animal.nome}: status alterado para “${STATUS_LABEL[novo]}”.`,
      acao: { label: "Desfazer", onClick: () => alterarStatusAnimal(animal.id, anterior) || falhou() },
    });
  }

  // H29: sem janela de confirmação — o "Desfazer" é a única proteção
  function excluir(animal) {
    if (!excluirAnimal(animal.id)) return falhou();
    avisar({
      mensagem: `Cadastro de ${animal.nome} excluído.`,
      acao: { label: "Desfazer", onClick: () => salvarAnimal(animal) || falhou() },
    });
  }

  return (
    <>
      <PainelCabecalho
        titulo="Meus animais"
        descricao={`Gerencie os animais cadastrados pelo ${abrigo.nome}. Altere o status direto na lista.`}
        acao={
          <Button to="/painel/cadastro">
            <Plus size={16} /> Cadastrar animal
          </Button>
        }
      />

      <div className={styles.toolbar}>
        <div className={styles.busca}>
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            className={controlClass}
            placeholder="Buscar por nome..."
            aria-label="Buscar por nome"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <select className={controlClass} aria-label="Filtrar por status" value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}>
          <option value="">Todos os status ({todos.length})</option>
          {STATUS_OPCOES.map((s) => (
            <option key={s} value={s}>
              {STATUS_CURTO[s]} ({todos.filter((a) => a.status === s).length})
            </option>
          ))}
          <option value="incompletos">Incompletos ({incompletos.length})</option>
        </select>
      </div>

      {animais.length === 0 ? (
        <EmptyState
          title={todos.length ? "Nenhum animal encontrado" : "Você ainda não cadastrou animais"}
          description={todos.length ? "Ajuste a busca ou o filtro de status." : "Comece cadastrando o primeiro animal do abrigo."}
          action={
            <Button to="/painel/cadastro">
              <Plus size={16} /> Cadastrar animal
            </Button>
          }
        />
      ) : (
        <ul className={styles.lista}>
          {animais.map((animal) => (
            <li key={animal.id} className={styles.linha}>
              <div className={styles.foto}>
                {animal.fotos?.[0] ? <img src={animal.fotos[0]} alt="" /> : <PawPrint size={22} aria-hidden="true" />}
              </div>
              <div className={styles.info}>
                <strong>{animal.nome}</strong>
                <span>
                  {animal.especie} · {animal.porte} · {animal.sexo} · {animal.idade}
                </span>
                {cadastroIncompleto(animal) && (
                  <span className={styles.incompleto}>
                    <TriangleAlert size={16} aria-hidden="true" />
                    <span>
                      Cadastro incompleto: {pendencias(animal).map((p) => p.texto).join("; ")}.{" "}
                      <Link to={`/painel/animais/${animal.id}/editar#${pendencias(animal)[0].campo}`}>
                        Completar<span className="sr-only"> o cadastro de {animal.nome}</span>
                      </Link>
                    </span>
                  </span>
                )}
              </div>
              <div className={styles.status} role="group" aria-label={`Status de ${animal.nome}`}>
                {STATUS_OPCOES.map((s) => (
                  <button
                    type="button"
                    key={s}
                    className={[styles.statusBtn, styles[`status-${s}`], animal.status === s ? styles.statusAtivo : ""].join(" ")}
                    aria-pressed={animal.status === s}
                    onClick={() => animal.status !== s && mudarStatus(animal, s)}
                  >
                    {animal.status === s && <Check size={14} aria-hidden="true" />}
                    {STATUS_CURTO[s]}
                  </button>
                ))}
              </div>
              <div className={styles.acoes}>
                <button type="button" className={styles.iconBtn} title="Editar" aria-label={`Editar ${animal.nome}`} onClick={() => navigate(`/painel/animais/${animal.id}/editar`)}>
                  <Pencil size={16} />
                </button>
                <a className={styles.iconBtn} href={`/animal/${animal.id}`} target="_blank" rel="noreferrer" title="Ver perfil público (abre em nova aba)" aria-label={`Ver perfil público de ${animal.nome} (abre em nova aba)`}>
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
                <button type="button" className={[styles.iconBtn, styles.perigo].join(" ")} title="Excluir" aria-label={`Excluir ${animal.nome}`} onClick={() => excluir(animal)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function PainelAnimais() {
  return <PainelShell>{(abrigo) => <ListaAnimais abrigo={abrigo} />}</PainelShell>;
}
