# P01 — Infraestrutura Central da Plataforma NEXACT

## Objetivo

Implantar a infraestrutura central da Plataforma NEXACT para que o projeto sustente o NEXACT ID, Banco de Dados Central, APIs, NEXACT Admin, licenciamento, dispositivos, feedback, downloads, atualizações e produtos futuros.

Esta implantação não altera páginas públicas, navegação, layout, SEO ou funcionalidades já existentes.

## Organização adotada

```txt
src/
├── app/                  # Site institucional, portal, admin e API handlers
├── components/           # Design System e componentes visuais
├── data/                 # Conteúdo institucional e catálogo estático atual
├── lib/                  # Utilitários existentes de UI/assets/metadata
├── modules/              # Registros lógicos de módulos da plataforma
├── platform/             # Infraestrutura central compartilhada
├── server/               # Backend compartilhado e domínios
└── types/                # Tipagens de apresentação existentes
```

## Separação de responsabilidades

| Área                    | Responsabilidade                                                        | Caminhos                                                         |
| ----------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Site Institucional      | Home, páginas públicas, SEO, catálogo e conteúdo institucional          | `src/app`, `src/components/marketing`, `src/components/products` |
| Plataforma              | Configuração central, manifesto de módulos, limites e contratos globais | `src/platform`, `src/modules`                                    |
| Backend                 | Domínios, serviços, repositories, banco, segurança e observabilidade    | `src/server`                                                     |
| APIs                    | Handlers REST públicos, autenticados, admin e internos                  | `src/app/api`                                                    |
| Serviços                | Camada de aplicação por domínio                                         | `src/server/services`                                            |
| Administração           | NEXACT Admin, permissões e operação interna                             | `src/app/admin`, `src/components/admin`, `src/server/admin`      |
| Recursos Compartilhados | Assets, tipagens, helpers e configuração global                         | `public/assets`, `src/lib`, `src/types`, `src/config`            |

## Infraestrutura central

A pasta `src/platform` passa a centralizar:

- `config.ts`: configuração global da plataforma.
- `modules.ts`: manifesto de módulos e limites arquiteturais.
- `errors.ts`: contrato padronizado de erros.
- `logging.ts`: contrato padronizado de logs.
- `types.ts`: tipos compartilhados por produtos e serviços.
- `utils.ts`: utilitários seguros, puros e sem efeito colateral.
- `index.ts`: ponto de exportação público da infraestrutura central.

## Módulos suportados

- NEXACT ID
- Banco de Dados Central
- APIs
- Painel Administrativo
- Licenciamento
- Gerenciamento de Dispositivos
- Feedback
- Downloads
- Atualizações
- Produtos atuais e futuros

## Segurança preparada

A infraestrutura foi organizada para receber:

- Autenticação
- Autorização
- Controle de acesso
- Auditoria
- Rate limit
- Criptografia

Essas funcionalidades permanecem preparadas, sem ativar novas regras de negócio nesta etapa.

## Compatibilidade

As rotas públicas existentes permanecem válidas.

O site institucional continua desacoplado da infraestrutura central e não depende de `src/platform` para renderizar as páginas públicas atuais.

## Próximas etapas recomendadas

1. Conectar NEXACT ID ao fluxo real de produto.
2. Criar contratos específicos para NexactCAD.
3. Evoluir licenciamento por dispositivo.
4. Implementar distribuição segura de instaladores.
5. Preparar manifesto de atualização por produto.
6. Expandir auditoria e logs estruturados.
