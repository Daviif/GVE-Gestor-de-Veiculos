import { useEffect, useId } from 'react';

interface Props {
  titulo: string;
  texto: string;
  /** Rótulo do botão que confirma, ex.: "Gerar nova senha". */
  confirmar: string;
  /** Ações destrutivas usam o botão vermelho. */
  perigo?: boolean;
  aoConfirmar(): void;
  aoVoltar(): void;
}

/** Confirmação no visual do sistema, no lugar do `window.confirm` do navegador. */
export function ModalConfirmar({ titulo, texto, confirmar, perigo, aoConfirmar, aoVoltar }: Props) {
  const idTitulo = useId();

  useEffect(() => {
    const aoApertar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoVoltar();
    };
    window.addEventListener('keydown', aoApertar);
    return () => window.removeEventListener('keydown', aoApertar);
  }, [aoVoltar]);

  return (
    <div
      className="modal-fundo"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) aoVoltar();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={idTitulo}>
        <h2 id={idTitulo} className="modal-titulo">
          {titulo}
        </h2>
        <p className="modal-texto">{texto}</p>
        <div className="modal-acoes">
          <button type="button" className="botao-borda botao-grande" autoFocus onClick={aoVoltar}>
            Voltar
          </button>
          <button
            type="button"
            className={perigo ? 'botao-perigo-cheio' : 'botao botao-grande'}
            onClick={aoConfirmar}
          >
            {confirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
