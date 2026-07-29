# Fase 2 da Plataforma NEXACT

Esta pasta registra a organização lógica da Fase 2 da Plataforma NEXACT.

A Fase 2 transforma o projeto de um site institucional com catálogo de produtos em uma plataforma preparada para backend compartilhado, NEXACT ID, licenciamento, dispositivos, instaladores, atualizações, feedback e futuros produtos do ecossistema.

## Princípios

- Não alterar a experiência pública existente.
- Manter o site institucional, SEO e URLs públicas preservados.
- Separar claramente páginas públicas, backend, APIs e módulos de plataforma.
- Projetar os módulos para atender inicialmente o NexactCAD sem acoplar a arquitetura a um único produto.
- Manter contratos e registros tipados antes de integrar novas funcionalidades reais.

## Camadas relacionadas

- `src/app`: rotas públicas, portal, admin e APIs HTTP.
- `src/components`: componentes visuais.
- `src/server`: domínios, serviços, repositories, autenticação, segurança, banco e observabilidade.
- `src/modules/phase-2`: mapa lógico e governança dos módulos de plataforma.
- `prisma`: schema, migrations e seeds do banco central.

## Módulos preparados

- Backend
- APIs
- Banco de Dados
- NEXACT ID
- NEXACT Admin
- Produtos
- Licenciamento
- Gerenciamento de Dispositivos
- Downloads e Instaladores
- Atualizações
- Feedback

Consulte `module-registry.ts` para o registro tipado utilizado por futuras integrações.
