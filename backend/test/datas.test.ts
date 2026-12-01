import { describe, expect, it } from 'vitest';
import { dentroDaJanela, hojeEmSaoPaulo, janelaDeDatas } from '../src/datas';

describe('janela de reserva (RN02)', () => {
  it('em 01/12 aceita de 01/12 a 08/12 (hoje até 7 dias à frente, pedido do técnico)', () => {
    expect(janelaDeDatas('2026-12-01')).toEqual([
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
      '2026-12-07',
      '2026-12-08',
    ]);
    expect(dentroDaJanela('2026-11-30', '2026-12-01')).toBe(false);
    expect(dentroDaJanela('2026-12-09', '2026-12-01')).toBe(false);
  });

  it('atravessa o fim do mês e do ano', () => {
    const janela = janelaDeDatas('2026-12-28');
    expect(janela[0]).toBe('2026-12-28');
    expect(janela.at(-1)).toBe('2027-01-04');
    expect(janela).toContain('2027-01-01');
  });

  it('conta a partir do dia em Brasília, não do UTC', () => {
    // 13/10 às 23:30 em Brasília já é 14/10 em UTC: a janela continua sendo a do dia 13.
    const hoje = hojeEmSaoPaulo(new Date('2026-10-14T02:30:00Z'));
    expect(hoje).toBe('2026-10-13');
    expect(janelaDeDatas(hoje)[0]).toBe('2026-10-13');
    expect(janelaDeDatas(hoje).at(-1)).toBe('2026-10-20');
  });
});
