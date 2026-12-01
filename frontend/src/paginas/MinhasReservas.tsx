import { ROTULO_TURNO, situacaoDaReserva, type Reserva } from '@gve/shared';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { api, mensagemDe } from '../api';
import { useSessao } from '../auth/contexto';
import { ModalConfirmar } from '../componentes/ModalConfirmar';
import { dataComSemana } from '../datas';
import { useToast } from '../toast/contexto';

interface PropsItem {
  reserva: Reserva;
  /** Cancelamento desta reserva em andamento: o botão fica desabilitado contra duplo clique. */
  cancelando: boolean;
  aoCancelar(reserva: Reserva): void;
}

/** Reserva futura: barra lateral azul, dados e botão "Cancelar" em vermelho. */
function ItemProxima({ reserva, cancelando, aoCancelar }: PropsItem) {
  return (
    <li className="reserva-proxima" aria-label={`Reserva ${reserva.destino}`}>
      <div className="reserva-barra" aria-hidden="true" />
      <div className="reserva-dados">
        <div className="reserva-titulo">
          {dataComSemana(reserva.data)} · {ROTULO_TURNO[reserva.turno]}
        </div>
        <div className="reserva-sub">
          {reserva.veiculo.modelo} · {reserva.veiculo.placa} — {reserva.destino}
        </div>
      </div>
      <button
        type="button"
        className="botao-perigo-pequeno"
        // Com várias reservas, "Cancelar" sozinho não diz qual (WCAG 2.4.4).
        aria-label={`Cancelar reserva de ${dataComSemana(reserva.data)}, ${ROTULO_TURNO[reserva.turno]}`}
        disabled={cancelando}
        onClick={() => aoCancelar(reserva)}
      >
        {cancelando ? 'Cancelando…' : 'Cancelar'}
      </button>
    </li>
  );
}

/** Reserva anterior ou cancelada: só leitura, com situação à direita. */
function ItemAnterior({ reserva }: { reserva: Reserva }) {
  const cancelada = reserva.status === 'CANCELADA';
  return (
    <li className="reserva-anterior">
      <div className="reserva-dados">
        <div className="reserva-titulo">
          {dataComSemana(reserva.data)} · {ROTULO_TURNO[reserva.turno]}
        </div>
        <div className="reserva-sub">
          {reserva.veiculo.modelo} · {reserva.veiculo.placa} — {reserva.destino}
        </div>
      </div>
      <span className={cancelada ? 'reserva-status cancelada' : 'reserva-status'}>
        {cancelada ? 'Cancelada' : 'Concluída'}
      </span>
    </li>
  );
}

/** Tela inicial (RF10, RF11): próximas reservas do usuário e histórico, com cancelamento. */
export function MinhasReservas() {
  const { usuario } = useSessao();
  const toast = useToast();
  const [reservas, setReservas] = useState<Reserva[] | undefined>(undefined);
  const [erro, setErro] = useState<string | null>(null);
  const [cancelando, setCancelando] = useState<number | null>(null);
  const primeiroNome = usuario?.nome.split(' ')[0];

  useEffect(() => {
    api<{ reservas: Reserva[] }>('/reservas/minhas')
      .then((r) => setReservas(r.reservas))
      .catch((e) => setErro(mensagemDe(e)));
  }, []);

  const { proximas, anteriores } = useMemo(() => {
    const agora = new Date();
    const proximas: Reserva[] = [];
    const anteriores: Reserva[] = [];
    // RC02: a reserva de hoje passa para "Anteriores" quando o turno começa (a API confere de novo).
    for (const r of reservas ?? []) {
      if (situacaoDaReserva(r, agora) === 'AGENDADA') proximas.push(r);
      else anteriores.push(r);
    }
    // A API já ordena por data desc; nas próximas quero a mais perto primeiro.
    proximas.reverse();
    return { proximas, anteriores };
  }, [reservas]);

  const [aCancelar, setACancelar] = useState<Reserva | null>(null);

  async function cancelar(reserva: Reserva) {
    setACancelar(null);
    setCancelando(reserva.id);
    try {
      const r = await api<{ reserva: Reserva }>(`/reservas/${reserva.id}/cancelar`, {
        metodo: 'POST',
        corpo: {},
      });
      setReservas((atuais) => atuais?.map((x) => (x.id === r.reserva.id ? r.reserva : x)));
      toast('Reserva cancelada.');
    } catch (e) {
      toast(mensagemDe(e));
    } finally {
      setCancelando(null);
    }
  }

  return (
    <div className="pagina pagina-media">
      {aCancelar && (
        <ModalConfirmar
          titulo="Cancelar reserva?"
          texto={`Cancelar a reserva de ${aCancelar.veiculo.placa} em ${dataComSemana(aCancelar.data)}?`}
          confirmar="Cancelar reserva"
          perigo
          aoConfirmar={() => void cancelar(aCancelar)}
          aoVoltar={() => setACancelar(null)}
        />
      )}
      <div className="pagina-topo">
        <div>
          <div className="so-desktop texto-suave">Olá, {primeiroNome}</div>
          <h1 className="titulo-pagina">Minhas reservas</h1>
        </div>
        <Link to="/reservas/nova" className="botao botao-nova-reserva">
          + Nova reserva
        </Link>
      </div>

      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}

      <section className="pilha-curta">
        <h2 className="rotulo-lista">Próximas</h2>
        {reservas === undefined ? (
          // Com erro de carga, a mensagem acima já explica; "Carregando…" ficaria para sempre.
          erro ? null : (
            <div className="vazio" role="status">
              Carregando…
            </div>
          )
        ) : proximas.length === 0 ? (
          <div className="vazio">Você não tem reservas futuras.</div>
        ) : (
          <ul className="lista-reservas">
            {proximas.map((r) => (
              <ItemProxima
                key={r.id}
                reserva={r}
                cancelando={cancelando === r.id}
                aoCancelar={setACancelar}
              />
            ))}
          </ul>
        )}
      </section>

      {anteriores.length > 0 && (
        <section className="pilha-curta">
          <h2 className="rotulo-lista">Anteriores</h2>
          <ul className="lista-reservas">
            {anteriores.map((r) => (
              <ItemAnterior key={r.id} reserva={r} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
