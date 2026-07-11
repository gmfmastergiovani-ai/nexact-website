# NEXACT Website

Fundação técnica do ecossistema digital NEXACT, construída com Next.js, React, TypeScript e Tailwind CSS.

## Requisitos

- Node.js 20.9 ou superior
- npm 10 ou superior

## Desenvolvimento local

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Verificações

```bash
npm run lint
npm run typecheck
npm run format:check
npm run build
```

O comando `npm run check` executa todas as verificações em sequência.

## Estrutura

- `src/app`: rotas e layouts do App Router.
- `src/components`: design system e componentes compartilhados.
- `src/modules`: limites dos domínios futuros da plataforma.
- `src/lib`: infraestrutura transversal controlada.
- `src/config`: configuração validada da aplicação.
- `src/hooks`: hooks React compartilhados, quando necessários.
- `src/types`: tipos realmente globais.
- `src/styles`: documentação e tokens visuais complementares.
- `src/data`: conteúdo estático tipado, quando necessário.
- `docs`: arquitetura, ADRs e runbooks.
- `prisma`: reservado para o schema e migrações de uma fase futura.
- `public`: somente ativos deliberadamente públicos.

## Escopo atual

Esta etapa contém apenas a fundação visual e técnica. Banco de dados, autenticação, áreas administrativa e do cliente, feedback beta, blog e APIs de negócio não fazem parte desta entrega.

Consulte o [Documento Mestre de Arquitetura](docs/ARQUITETURA-MESTRE-NEXACT.md) antes de ampliar o projeto.
