# Painel Administrativo NEXACT

O Painel Administrativo Oficial da NEXACT centraliza a operação do ecossistema SaaS.

## Rotas

- `/admin`
- `/admin/dashboard`
- `/admin/users`
- `/admin/roles`
- `/admin/apps`
- `/admin/licenses`
- `/admin/plans`
- `/admin/payments`
- `/admin/downloads`
- `/admin/content`
- `/admin/blog`
- `/admin/help-center`
- `/admin/feedback`
- `/admin/notifications`
- `/admin/analytics`
- `/admin/logs`
- `/admin/audit`
- `/admin/ai`
- `/admin/settings`

## Módulos

- Dashboard executivo
- Gestão de usuários
- Perfis e permissões
- Aplicativos
- Licenças
- Planos
- Pagamentos
- Downloads
- Conteúdo
- Blog
- Central de ajuda
- Feedbacks
- Notificações
- Analytics
- Logs
- Auditoria
- IA
- Configurações

## Permissões

As permissões estão documentadas em `src/server/admin/admin-permissions.ts`.

Perfis previstos:

- Administrador
- Cliente
- Beta Tester
- Suporte
- Desenvolvedor

## IA

O núcleo inicial de IA está em `src/server/ai/provider.ts`.

A abstração `AIProvider` permite trocar o provider futuramente sem acoplar o painel a um único modelo.

Casos preparados:

- Assistente administrativo
- Sugestões inteligentes
- Resumos automáticos
- Classificação de feedbacks
- Pesquisa semântica
- Base de conhecimento
- Automações futuras

## Segurança

- Rotas administrativas marcadas como `noindex`.
- Sidebar e módulos documentam permissão necessária.
- `/api/admin/*` é protegido pelo proxy e exige header `Authorization`.
- Auditoria e logs estão modelados no backend.

## Próximas integrações

- Conectar CRUDs ao Prisma/Supabase em cada tela.
- Implementar sessão server-side Supabase para proteger `/admin/*`.
- Implementar paginação real, filtros persistentes e busca.
- Conectar pagamentos sandbox Stripe/Mercado Pago.
- Conectar provider real de IA.
