import { z } from 'zod';
import { EMAIL_MAX } from './usuarios';

export const SENHA_MIN = 8;
export const SENHA_MAX = 128;

/**
 * Login por e-mail (RF01). Validado igual no formulário e na API. Os máximos são os
 * do cadastro: nada maior existe, e o login digitado vai para o log quando a conta não existe.
 */
export const loginSchema = z.object({
  login: z.string().trim().min(1, 'Informe o e-mail.').max(EMAIL_MAX, 'E-mail longo demais.'),
  senha: z.string().min(1, 'Informe a senha.').max(SENHA_MAX, 'Senha longa demais.'),
});

export type LoginEntrada = z.infer<typeof loginSchema>;

/**
 * Troca da própria senha (RF14). A senha atual é dispensada só na troca obrigatória do
 * primeiro acesso, logo depois de entrar com a senha temporária.
 */
export const trocaSenhaSchema = z
  .object({
    senhaAtual: z.string().min(1, 'Informe a senha atual.').optional(),
    novaSenha: z
      .string()
      .min(SENHA_MIN, `A senha precisa ter ao menos ${SENHA_MIN} caracteres.`)
      .max(SENHA_MAX, `A senha pode ter no máximo ${SENHA_MAX} caracteres.`),
  })
  .refine((dados) => dados.novaSenha !== dados.senhaAtual, {
    message: 'A nova senha deve ser diferente da atual.',
    path: ['novaSenha'],
  });

export type TrocaSenhaEntrada = z.infer<typeof trocaSenhaSchema>;

export type Perfil = 'ADMINISTRADOR' | 'SERVIDOR';

/** Usuário da sessão, devolvido por /auth/login e /auth/me. */
export interface UsuarioSessao {
  id: number;
  nome: string;
  email: string;
  perfil: Perfil;
  trocaSenhaObrigatoria: boolean;
}

/** O e-mail não diferencia maiúsculas nem espaços nas pontas. */
export function normalizarLogin(login: string): string {
  return login.trim().toLowerCase();
}
