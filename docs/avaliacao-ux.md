# Avaliação do sistema pela Secretaria de Educação

Avaliação formal do Gestão Veicular feita pela Secretaria Municipal de Educação de Barão de Cocais
depois de testar o sistema em uso.

| Item            | Valor                                                                         |
| --------------- | ----------------------------------------------------------------------------- |
| Avaliador       | Dieuvane Oliveira da Silva, Coordenador de Tecnologia da Educação             |
| Data            | 04/12/2026                                                                    |
| Assinatura      | Digital, pelo gov.br (verificável em https://validar.iti.gov.br)              |
| Documento       | [analise-secretaria-assinada-2026-12-04.pdf](avaliacao/analise-secretaria-assinada-2026-12-04.pdf) |

## Resultado

Os seis critérios avaliados foram considerados **"Atende"**.

| Critério avaliado                      | Resultado |
| -------------------------------------- | --------- |
| Resolução do conflito de agendamentos  | Atende    |
| Facilidade de uso                      | Atende    |
| Cadastro e controle de acesso          | Atende    |
| Regras e registro de agendamentos      | Atende    |
| Funcionamento e estabilidade           | Atende    |
| Continuidade (hospedagem e backup)     | Atende    |

## O que a secretaria destacou

- **Conflito resolvido:** o bloqueio de reservas simultâneas (RN01) acaba com a principal causa de
  desencontros e com a dependência do grupo de WhatsApp.
- **Agenda visível:** os horários livres e ocupados de cada carro aparecem sem precisar perguntar no grupo (RF13).
- **Facilidade de uso:** reservar é tão rápido quanto mandar uma mensagem, funciona no celular e
  dispensa treinamento (RF06, RNF02, RNF03).
- **Controle de acesso:** cada reserva tem um responsável identificado pelo login; o administrador
  inativa contas e redefine senhas (RF01, RF03, RF04).
- **Proteção de dados:** o sistema guarda só os dados básicos dos usuários, como pede a LGPD (RNF13).
- **Registro e histórico:** quem reservou, o carro, o dia, o turno e o destino ficam registrados, o que
  serve para controle interno e prestação de contas (RF15, RF16).
- **Estabilidade:** nenhum erro ou travamento foi observado nos testes.
- **Continuidade:** o sistema roda na VPS mantida pela própria secretaria, com acesso garantido às
  cópias de segurança (RNF12).

Conclusão do documento: *"O sistema atende integralmente às demandas da Secretaria Municipal de
Educação quanto à gestão do agendamento dos veículos e das rotas utilizadas pelos servidores da pasta."*

## Observação da equipe

A análise cita "cancelamento e alteração" de reservas. O sistema permite **cancelar**; para mudar uma
reserva, o servidor cancela e faz outra. Não existe edição de reserva.
