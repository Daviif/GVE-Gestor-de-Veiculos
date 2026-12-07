-- LGPD: o CPF deixa de ser coletado. Só nome, e-mail e perfil ficam no cadastro.
DROP INDEX "usuario_cpf_key";
ALTER TABLE "usuario" DROP CONSTRAINT "usuario_cpf_check";
ALTER TABLE "usuario" DROP COLUMN "cpf";

-- Tentativas antigas de login por CPF ficaram legíveis na auditoria: troca pelo hash (igual ao que a API grava).
UPDATE "log_auditoria"
SET "detalhes" = jsonb_set("detalhes", '{login}', to_jsonb('sha256:' || encode(sha256(convert_to("detalhes"->>'login', 'UTF8')), 'hex')))
WHERE "detalhes"->>'login' ~ '^[0-9]{11}$';
