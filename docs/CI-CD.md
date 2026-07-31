# P19 — Pipeline de Qualidade Contínua e CI/CD

Data de implantação: 31 de julho de 2026  
Escopo inicial: Plataforma NEXACT.  
Escopo preparado: NexactCAD e futuros produtos do ecossistema.

## Objetivo

O pipeline oficial garante que alterações passem por validação automática antes de chegarem ao ambiente principal. A estratégia usa GitHub Actions para qualidade contínua e Vercel para publicação automática da Plataforma NEXACT.

## Ambientes

| Ambiente        | Branch/Origem                 | Finalidade                                    |
| --------------- | ----------------------------- | --------------------------------------------- |
| Desenvolvimento | branches de feature           | implementação e revisão inicial               |
| Homologação     | `homologation` e `release/**` | validação pré-produção                        |
| Produção        | `main`                        | publicação pública em `https://nexact.com.br` |
| Hotfix          | `hotfix/**`                   | correções urgentes rastreáveis                |

## Workflows implantados

### Quality Gate

Arquivo: `.github/workflows/quality.yml`

Executa automaticamente em:

- Pull Requests para `main`, `develop` e `homologation`.
- Push em `main`, `develop`, `homologation`, `release/**` e `hotfix/**`.
- Execução manual via `workflow_dispatch`.

Validações:

- Instalação limpa com `npm ci`.
- Prisma validate.
- Asset Registry validate.
- Security scan.
- Lint.
- Typecheck.
- Prettier check.
- Testes unitários.
- Testes de integração.
- Build de produção.
- `npm audit --audit-level=critical`.
- Upload de relatórios como artefatos.

### Production readiness

Executado após o Quality Gate em `main`.

Verifica:

- Domínio oficial `https://nexact.com.br`.
- Relatório de homologação P18.
- Documentação de CI/CD.

### Release Traceability

Arquivo: `.github/workflows/release.yml`

Executa em:

- Tags `v*.*.*`.
- Execução manual com versão semântica.

Gera:

- Relatório de release.
- Commit associado.
- Últimos commits.
- Artefato de rastreabilidade.

## Scripts locais

| Script                  | Finalidade                                                          |
| ----------------------- | ------------------------------------------------------------------- |
| `npm run security:scan` | procura segredos, tokens e caminhos pessoais em arquivos rastreados |
| `npm run ci:quality`    | executa a esteira completa local da Plataforma                      |
| `npm run check`         | alias para `ci:quality`                                             |

## Versionamento

A Plataforma NEXACT adota Semantic Versioning:

- `major`: alteração incompatível ou reformulação substancial.
- `minor`: nova funcionalidade compatível.
- `patch`: correção compatível.

Releases devem ser associadas a tags no formato:

```bash
git tag v1.0.0
git push origin v1.0.0
```

## Processo de Pull Request

1. Criar branch de feature.
2. Abrir Pull Request para `develop`, `homologation` ou `main`.
3. Aguardar Quality Gate.
4. Corrigir falhas críticas.
5. Aprovar revisão.
6. Fazer merge somente com pipeline aprovado.

## Processo de deploy

1. Merge ou push em `main`.
2. GitHub Actions executa o Quality Gate.
3. Vercel executa build/deploy automático.
4. Verificar publicação em `https://nexact.com.br`.
5. Registrar evidência quando houver release pública.

## Segurança

O pipeline bloqueia:

- Segredos hardcoded.
- Chaves privadas.
- Tokens comuns.
- Caminhos pessoais absolutos.
- Vulnerabilidades críticas de dependências.
- Quebras de build, tipos, lint ou testes.

Segredos reais devem existir apenas em:

- Vercel Environment Variables.
- GitHub Actions Secrets, quando necessário.
- Cofres externos aprovados futuramente.

## NexactCAD

O NexactCAD está preparado para pipeline próprio, mas o repositório local ainda não possui remoto configurado. Até que o remoto seja definido, a homologação deve ser executada localmente:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:homologation
```

Um template oficial de workflow está disponível em:

`docs/ci-cd/nexactcad-quality-template.yml`

## Pendências

- Configurar remoto oficial do NexactCAD.
- Ativar branch protection no GitHub para exigir o Quality Gate antes de merge.
- Definir política de cobertura mínima.
- Integrar relatórios de cobertura e testes a dashboards.
- Automatizar changelog completo com Conventional Commits.
- Revisar vulnerabilidades altas/moderadas reportadas por `npm audit --audit-level=high` assim que os pacotes upstream disponibilizarem correções.
