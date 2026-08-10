# ADR-008 — Stack de runtime da Plataforma NEXACT

- Status: Aceita
- Data: 2026-08-08

## Contexto

Após o hardening H01, o primeiro bloqueio operacional era selecionar uma stack para NEX-PLAT-02. A solução precisa preservar o monólito modular, contratos REST/OpenAPI, PostgreSQL, containers, testes e portabilidade de cloud.

## Decisão

Adotar **TypeScript 5.9**, **Node.js 24**, **NestJS 11 com Fastify 5** e **PostgreSQL**. Acesso a dados usa repositories com `pg` e SQL parametrizado; migrações SQL são explícitas e checksumadas. DTOs/configuração usam Zod. Tokens compactos usam assinatura assimétrica Ed25519 pelo módulo criptográfico nativo do Node, com validação estrita de algoritmo e claims. Testes usam Vitest.

O runtime é container-first e provider-neutral. Serviços gerenciados podem ser escolhidos posteriormente por adaptadores e ADR específica, sem alterar domínio ou casos de uso.

## Consequências

- NestJS fornece módulos, DI, controllers e guards coerentes com as fronteiras já documentadas.
- Fastify reduz overhead HTTP e oferece plugins maduros de segurança/rate limiting.
- SQL explícito evita que um ORM oculte ownership ou gere relações entre módulos.
- A equipe assume responsabilidade por repositories, migrações compatíveis e mapeamento de rows.
- Node.js 24 é a linha alvo; CI também verifica a versão mínima declarada no projeto.
