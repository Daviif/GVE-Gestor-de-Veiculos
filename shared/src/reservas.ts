import { z } from 'zod';
import { FUSO, hojeEmSaoPaulo, somarDias } from './datas';
import { ID_MAX } from './ids';

/** Turnos de reserva (RN04). */
export const TURNOS = ['MATUTINO', 'VESPERTINO'] as const;
export type Turno = (typeof TURNOS)[number];

export const ROTULO_TURNO: Record<Turno, string> = {
  MATUTINO: 'Manhã',
  VESPERTINO: 'Tarde',
};

/** Horário de cada turno, em horas cheias de Brasília. O vespertino termina às 17h. */
export const HORARIO_TURNO: Record<Turno, { inicio: number; fim: number }> = {
  MATUTINO: { inicio: 7, fim: 12 },
  VESPERTINO: { inicio: 13, fim: 17 },
};

/** 'MATUTINO' → '7h às 12h'. */
export function horarioDoTurno(turno: Turno): string {
  const { inicio, fim } = HORARIO_TURNO[turno];
  return `${inicio}h às ${fim}h`;
}

/** Data ('YYYY-MM-DD') e minutos desde a meia-noite, no fuso de Brasília. */
function agoraEmSaoPaulo(agora: Date): { data: string; minutos: number } {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: FUSO,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(agora)
      .map((p) => [p.type, p.value]),
  );
  return {
    data: `${partes.year}-${partes.month}-${partes.day}`,
    minutos: Number(partes.hour) * 60 + Number(partes.minute),
  };
}

/**
 * RN05: só reservas futuras podem ser canceladas. A de hoje deixa de ser futura quando o
 * turno começa (7h ou 13h em Brasília). Usada pela API e pela tela, para decidirem igual.
 */
export function turnoJaComecou(data: string, turno: Turno, agora: Date = new Date()): boolean {
  const hoje = agoraEmSaoPaulo(agora);
  if (data !== hoje.data) return data < hoje.data;
  return hoje.minutos >= HORARIO_TURNO[turno].inicio * 60;
}

/** Situação de uma reserva vista pelo usuário: agendada, concluída ou cancelada. */
export type SituacaoReserva = 'AGENDADA' | 'CONCLUIDA' | 'CANCELADA';

/**
 * RC02: a reserva ativa é agendada (futura) até o turno começar e concluída (passada) depois.
 * Mesma linha de corte do cancelamento (RN05), para a tela nunca mostrar como "próxima" uma
 * reserva que já não pode ser cancelada.
 */
export function situacaoDaReserva(
  reserva: { status: 'ATIVA' | 'CANCELADA'; data: string; turno: Turno },
  agora: Date = new Date(),
): SituacaoReserva {
  if (reserva.status === 'CANCELADA') return 'CANCELADA';
  return turnoJaComecou(reserva.data, reserva.turno, agora) ? 'CONCLUIDA' : 'AGENDADA';
}

export const DESTINO_MAX = 200;

/** RN02, RN03: a reserva é feita de hoje até 7 dias à frente (turno que já começou não vale:
 *  ver `turnoJaComecou`). A API valida; a agenda usa para mostrar "+ reservar" só nas células
 *  em que a reserva é permitida. */
export const ANTECEDENCIA_MIN = 0;
export const ANTECEDENCIA_MAX = 7;

/** As datas da janela de reserva (RN02, de hoje a D+7), como 'YYYY-MM-DD'. */
export function janelaDeDatas(hoje: string = hojeEmSaoPaulo()): string[] {
  const datas: string[] = [];
  for (let d = ANTECEDENCIA_MIN; d <= ANTECEDENCIA_MAX; d++) datas.push(somarDias(hoje, d));
  return datas;
}

/**
 * A data está dentro da janela (RN02)? A API valida com ela; a agenda usa a mesma para
 * mostrar "+ reservar" só nas células em que a reserva é permitida.
 */
export function dentroDaJanela(data: string, hoje: string = hojeEmSaoPaulo()): boolean {
  return janelaDeDatas(hoje).includes(data);
}

/**
 * 'YYYY-MM-DD' que existe no calendário. Recusa 2026-02-31 (o Date viraria 03/03) e
 * 2026-13-01 (o Date fica inválido e toISOString lançaria RangeError, virando erro 500).
 */
export const dataSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.')
  .refine((data) => {
    const dia = new Date(`${data}T00:00:00.000Z`);
    return !Number.isNaN(dia.getTime()) && dia.toISOString().startsWith(data);
  }, 'Data inválida.');

/** Nova reserva (RF06). Validado igual no formulário e na API. */
export const novaReservaSchema = z.object({
  data: dataSchema,
  turno: z.enum(TURNOS, { error: 'Selecione o turno.' }),
  veiculoId: z.coerce
    .number({ error: 'Selecione o veículo.' })
    .int()
    .positive('Selecione o veículo.')
    .max(ID_MAX, 'Selecione o veículo.'),
  destino: z
    .string()
    .trim()
    .min(1, 'Informe o destino.')
    .max(DESTINO_MAX, `O destino pode ter no máximo ${DESTINO_MAX} caracteres.`),
});

export type NovaReservaEntrada = z.input<typeof novaReservaSchema>;

/** Consulta de disponibilidade por data e turno (RF07). */
export const disponibilidadeQuerySchema = z.object({
  data: dataSchema,
  turno: z.enum(TURNOS, { error: 'Selecione o turno.' }),
});

/** Um veículo na tela de escolha: ocupado = já reservado naquela data/turno. */
export interface VeiculoDisponivel {
  id: number;
  placa: string;
  modelo: string;
  ocupado: boolean;
}

/** Reserva como a API devolve. */
export interface Reserva {
  id: number;
  data: string;
  turno: Turno;
  destino: string;
  status: 'ATIVA' | 'CANCELADA';
  veiculo: { id: number; placa: string; modelo: string };
}

export const MOTIVO_CANCELAMENTO_MAX = 200;

/**
 * Cancelamento (RF11, RF12). O motivo é obrigatório quando um administrador cancela a
 * reserva de outro usuário; o próprio autor cancela sem precisar explicar.
 */
export const cancelamentoSchema = z.object({
  motivo: z
    .string()
    .trim()
    .max(
      MOTIVO_CANCELAMENTO_MAX,
      `O motivo pode ter no máximo ${MOTIVO_CANCELAMENTO_MAX} caracteres.`,
    )
    .optional(),
});

export type CancelamentoEntrada = z.input<typeof cancelamentoSchema>;

/** RF13: a agenda devolve no máximo 31 dias (uma janela que cabe no mês). */
export const AGENDA_JANELA_MAX_DIAS = 31;

export const agendaQuerySchema = z.object({
  inicio: dataSchema,
  fim: dataSchema,
});

/** Item da agenda da frota: uma reserva ativa com o nome de quem reservou. */
export interface ReservaAgenda {
  id: number;
  data: string;
  turno: Turno;
  destino: string;
  veiculo: { id: number; placa: string; modelo: string };
  usuario: { id: number; nome: string };
}

/** Veículo que ganha linha na agenda (os ativos, mais os que têm reserva na janela). */
export interface VeiculoAgenda {
  id: number;
  placa: string;
  modelo: string;
}

/** Feriado da janela: a agenda mostra o dia fechado para reservas (RN11). */
export interface FeriadoAgenda {
  data: string;
  descricao: string;
}

/** Resposta de GET /agenda: tudo o que a grade precisa para desenhar também as células livres. */
export interface RespostaAgenda {
  reservas: ReservaAgenda[];
  veiculos: VeiculoAgenda[];
  feriados: FeriadoAgenda[];
}
