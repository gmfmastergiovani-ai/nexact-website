# P14 — Sistema Central de Perfis, Papéis e Permissões

O IAM/RBAC da Plataforma NEXACT centraliza a autorização do ecossistema. Ele define quem pode acessar cada módulo, qual ação pode executar e em qual escopo essa decisão é válida.

O objetivo é impedir que produtos, páginas ou módulos administrativos criem regras próprias de permissão. NEXACT Admin, NEXACT ID, APIs centrais, licenciamento, downloads, releases e futuros aplicativos devem consultar a camada oficial de IAM.

## Conceitos

- **Usuário**: conta autenticada pelo NEXACT ID.
- **Papel**: conjunto de permissões atribuído a um usuário.
- **Permissão**: ação granular em um módulo, como `users:administer` ou `downloads:administer`.
- **Escopo**: limite de aplicação da permissão.
- **Herança**: um papel pode herdar permissões de outro papel.
- **Política**: regra preparada para condições futuras e ABAC.
- **Auditoria**: decisões críticas e alterações de acesso devem gerar eventos rastreáveis.

## Papéis oficiais

- `super-admin`: acesso total ao ecossistema.
- `admin`: administração operacional da plataforma.
- `manager`: gestão de organizações, produtos, usuários e catálogo.
- `moderator`: triagem de feedbacks e conteúdo.
- `support`: suporte com leitura administrativa e atendimento.
- `finance`: planos, licenças, pagamentos e visão de receita.
- `developer`: releases, downloads, produtos, IA e auditoria técnica.
- `beta-tester`: uso beta e envio de feedback.
- `user`: acesso padrão do cliente.
- `guest`: acesso mínimo preparado para convites e colaboração futura.

## Permissões oficiais

As permissões seguem o padrão:

```txt
<módulo>:<ação>
```

Exemplos:

- `admin:read`
- `admin:write`
- `iam:view`
- `iam:administer`
- `users:view`
- `users:administer`
- `organizations:view`
- `organizations:administer`
- `products:view`
- `products:administer`
- `licenses:read`
- `licenses:administer`
- `devices:view`
- `devices:administer`
- `downloads:administer`
- `releases:administer`
- `feedback:read`
- `feedback:write`
- `feedback:moderate`
- `analytics:view`
- `audit:view`
- `settings:configure`

Permissões legadas como `apps:write` e `licenses:write` continuam compatíveis por mapeamento interno, mas novos módulos devem utilizar as permissões centrais.

## Escopos

Escopos suportados:

- `PLATFORM`
- `ORGANIZATION`
- `TEAM`
- `PRODUCT`
- `PROJECT`
- `RESOURCE`

Um papel atribuído em `PLATFORM` pode ser usado como permissão ampla. Atribuições em escopos menores devem informar `scopeId` quando a integração real exigir vínculo com organização, equipe, produto ou recurso.

## ABAC preparado

O sistema permanece RBAC como modelo principal, mas já possui campos de `conditions` em políticas e vínculos de permissões para evolução futura com ABAC.

Exemplos futuros:

- permitir ação apenas em horário comercial;
- limitar por país, domínio, produto ou licença;
- liberar downloads apenas para canal beta;
- exigir 2FA para ações críticas.

## Banco de dados

Modelos Prisma criados:

- `IamPermission`
- `IamRole`
- `IamRolePermission`
- `IamRoleInheritance`
- `IamRoleAssignment`
- `IamPolicy`
- `IamPolicyRule`
- `IamPolicyAssignment`

Enums:

- `PermissionEffect`
- `PermissionScope`
- `PermissionAction`

## Serviços

Arquivo principal:

```txt
src/server/iam/iam-service.ts
```

Responsabilidades:

- listar papéis;
- listar permissões;
- criar papéis customizados;
- duplicar papéis;
- associar permissões;
- atribuir papéis a usuários;
- sincronizar catálogo oficial;
- validar permissões;
- registrar negativas de acesso em auditoria.

Quando o banco não está configurado, o serviço usa fallback seguro com o catálogo oficial em TypeScript para manter build, preview e desenvolvimento local funcionando.

## APIs administrativas

Endpoints:

- `GET /api/admin/iam/roles`
- `POST /api/admin/iam/roles`
- `POST /api/admin/iam/roles/:id/duplicate`
- `GET /api/admin/iam/permissions`
- `POST /api/admin/iam/assignments`
- `POST /api/admin/iam/role-permissions`
- `POST /api/admin/iam/bootstrap`

Todas as rotas exigem NEXACT ID e validação administrativa server-side.

## NEXACT Admin

Interface:

```txt
/admin/roles
```

A página apresenta:

- indicadores de papéis e permissões;
- busca e filtros preparados;
- lista de papéis oficiais;
- matriz de permissões;
- endpoints do módulo;
- documentação operacional.

## Fluxo de autorização

1. Usuário autentica pelo NEXACT ID.
2. API identifica o usuário e seu papel base.
3. IAM resolve permissões atribuídas no banco.
4. Permissões com `DENY` prevalecem sobre `ALLOW`.
5. Na ausência de atribuição explícita, usa-se fallback oficial por papel.
6. Acesso negado é registrado como `iam.access.denied`.

## Integrações

O IAM/RBAC integra:

- NEXACT ID;
- Banco de Dados Central;
- NEXACT Admin;
- APIs Centrais;
- Gerenciamento de usuários e organizações;
- Sistema de licenciamento;
- Releases e downloads;
- Auditoria.

## Regras de evolução

- Não criar novas regras de permissão diretamente no cliente.
- Não permitir acesso administrativo sem validação server-side.
- Não reutilizar permissões genéricas quando existir permissão granular.
- Não remover permissões oficiais sem plano de migração.
- Registrar mudanças críticas de acesso em auditoria.
- Preferir papéis customizados clonados a alterações diretas em papéis de sistema.
