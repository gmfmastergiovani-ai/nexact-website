# P13 — Catálogo Central de Produtos, Planos e Licenças

O Catálogo Central é a fonte oficial para produtos, serviços, módulos, pacotes, planos, recursos, benefícios e regras comerciais da Plataforma NEXACT.

Ele foi criado para atender inicialmente o NexactCAD e permanecer extensível para todos os produtos atuais e futuros do ecossistema.

## Objetivos

- Centralizar cadastro e gestão comercial.
- Evitar regras comerciais duplicadas nos aplicativos.
- Permitir ativar/desativar recursos por plano.
- Preparar pacotes como Fácil Life, Fácil Pro, Fácil Plus, Fácil Max e Fácil 360.
- Integrar licenciamento, downloads, releases, Admin e APIs centrais.

## Entidades principais

| Entidade            | Finalidade                                                        |
| ------------------- | ----------------------------------------------------------------- |
| `App`               | Produto, serviço ou módulo comercial.                             |
| `ProductFeature`    | Recurso funcional do produto, agrupável por módulo.               |
| `Plan`              | Plano comercial: Free, Beta, Trial, Mensal, Anual etc.            |
| `PlanFeature`       | Associação entre plano e recurso, com limite opcional.            |
| `PlanBenefit`       | Benefícios e condições comerciais exibíveis por plano.            |
| `CommercialPackage` | Pacote com múltiplos produtos e planos.                           |
| `PackageProduct`    | Produto incluído em um pacote.                                    |
| `PackagePlan`       | Plano associado a um pacote.                                      |
| `License`           | Licença emitida a partir do produto/plano e recursos do catálogo. |
| `LicenseHistory`    | Histórico de transições e alterações.                             |

## APIs administrativas

Todas exigem NEXACT ID e perfil administrativo.

- `GET /api/admin/products`
- `POST /api/admin/products`
- `GET /api/admin/plans`
- `POST /api/admin/plans`
- `GET /api/admin/catalog/features`
- `POST /api/admin/catalog/features`
- `GET /api/admin/catalog/packages`
- `POST /api/admin/catalog/packages`
- `POST /api/admin/catalog/plan-features`

## APIs versionadas

- `GET /api/v1/products`
- `GET /api/v1/apps`
- `GET /api/v1/plans`
- `GET /api/v1/licensing/licenses`
- `POST /api/v1/licensing/validate`

## Integração com licenciamento

O serviço `licensingService.createAutomatic` consulta `catalogService.resolvePlanFeatureKeys` quando uma licença é criada sem recursos explícitos.

Fluxo:

1. A plataforma identifica produto e plano.
2. O catálogo busca recursos textuais do plano.
3. O catálogo busca recursos ativos vinculados ao plano e ao produto.
4. A licença recebe a lista consolidada de recursos.
5. A decisão de validação permanece assinada por HMAC.

Isso permite habilitar ou bloquear funcionalidades por plano sem alterar o código do aplicativo.

## Interface administrativa

- `/admin/products`: produtos, recursos e pacotes.
- `/admin/plans`: planos, benefícios, limites e integração com licenças.

## Segurança e governança

- Validação server-side com Zod.
- Proteção por `assertAdminUser` e `assertAdminWriteUser`.
- Auditoria para criação de produtos, planos, recursos, pacotes e associações.
- Histórico de licenças preservado no módulo de licenciamento.
- Configuração extensível por `metadata`, `limits`, `eligibility` e `renewalPolicy`.

## Próximas evoluções

- CRUD completo com formulários interativos.
- Versionamento visual das configurações comerciais.
- Histórico detalhado por produto/plano/recurso.
- Controle granular de elegibilidade por organização.
- SDK para consumo de catálogo/licença pelo NexactCAD.
- Tela dedicada para comparação de planos.
