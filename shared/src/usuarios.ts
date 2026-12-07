import { z } from 'zod';

export const NOME_MAX = 120;
export const EMAIL_MAX = 254;

/** Perfis possíveis de um usuário (RN08). */
export const PERFIS = ['ADMINISTRADOR', 'SERVIDOR'] as const;

/** Cadastro e edição de usuário (RF03, RN08). Validado igual no formulário e na API. */
export const usuarioSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, 'Informe o nome.')
    .max(NOME_MAX, `O nome pode ter no máximo ${NOME_MAX} caracteres.`),
  email: z
    .string()
    .trim()
    .min(1, 'Informe o e-mail.')
    .transform((valor) => valor.toLowerCase())
    .pipe(
      z
        .email('E-mail inválido.')
        .max(EMAIL_MAX, `O e-mail pode ter no máximo ${EMAIL_MAX} caracteres.`),
    ),
  perfil: z.enum(PERFIS, { error: 'Selecione o perfil.' }),
});

export type UsuarioEntrada = z.input<typeof usuarioSchema>;

/** Ativa ou desativa o acesso (RN10: desativado, nunca excluído). */
export const situacaoUsuarioSchema = z.object({
  ativo: z.boolean({ error: 'Informe se o usuário fica ativo.' }),
});

/** Usuário como a API devolve (sem a senha). */
export interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: (typeof PERFIS)[number];
  ativo: boolean;
  trocaSenhaObrigatoria: boolean;
}
