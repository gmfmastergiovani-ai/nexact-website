# Central de Downloads — P11

A Central de Downloads é o módulo oficial da Plataforma NEXACT para disponibilizar instaladores, atualizações, utilitários, drivers, ferramentas auxiliares, documentações públicas, manuais e release notes.

Ela atende inicialmente o NexactCAD e reutiliza a infraestrutura de distribuição e releases já criada para suportar todos os produtos atuais e futuros do ecossistema.

## Objetivos

- Concentrar downloads oficiais em um único catálogo.
- Organizar arquivos por produto, categoria, plataforma, arquitetura, canal, versão e publicação.
- Destacar versões recomendadas.
- Manter histórico de versões.
- Preparar controle por sessão, licença e perfil administrativo.
- Registrar eventos de download em auditoria.

## Interfaces

- Central pública: `/downloads`
- NexactCAD Beta: `/downloads/nexactcad`
- Página oficial do produto: `/nexactcad`
- Admin: `/admin/downloads`
- API pública: `GET /api/v1/downloads`
- Versão recomendada: `GET /api/v1/downloads/latest`
- Histórico: `GET /api/v1/downloads/history`
- Solicitação de arquivo: `GET /api/v1/downloads/:id`
- API administrativa: `GET /api/admin/downloads`

## Organização dos downloads

Cada item do catálogo possui:

- produto;
- versão;
- build;
- plataforma;
- arquitetura;
- canal;
- categoria;
- data de publicação;
- tamanho;
- checksum;
- assinatura digital preparada;
- release notes;
- status;
- nível de acesso;
- estatísticas de download.

## Categorias oficiais

- `installer`
- `update`
- `utility`
- `driver`
- `tool`
- `documentation`
- `manual`
- `release-notes`

## Níveis de acesso

- `public`: disponível sem login.
- `authenticated`: exige NEXACT ID.
- `license`: exige NEXACT ID e validação pelo Sistema Central de Licenciamento.
- `admin`: exige perfil administrativo.

## Fluxo de download

1. Produto, site, portal ou Admin consulta `GET /api/v1/downloads`.
2. A Central destaca os itens recomendados por produto.
3. Usuário solicita `GET /api/v1/downloads/:id`.
4. A plataforma valida o nível de acesso.
5. Downloads restritos por licença passam por `licensingService.validateAccess`.
6. Quando o arquivo estiver disponível, a API redireciona para a URL oficial.
7. O evento é registrado em `AuditLog` como `download.requested`.

## Estatísticas

Nesta etapa, as estatísticas são preparadas a partir de eventos de auditoria:

- quantidade de downloads;
- último download;
- origem;
- plataforma;
- canal;
- produto;
- versão.

## Integrações

- `distributionService`: releases e instaladores.
- `downloadCenterService`: catálogo, filtros, histórico, recomendados e grants.
- `licensingService`: controle de downloads protegidos por licença.
- `AuditLog`: estatísticas e rastreabilidade.
- NEXACT Admin: operação visual em `/admin/downloads`.

## Pendências futuras

- Integração real com storage/CDN.
- URLs assinadas de curta duração.
- Assinatura digital real de instaladores.
- Upload administrativo de instaladores.
- Relatórios avançados de downloads por produto, versão e origem.
- Políticas detalhadas por plano/licença.

## Lançamento público — NexactCAD Beta

A experiência pública v1.0 destaca o NexactCAD `0.2.0 Beta`, Build 61, para Windows 10/11 x64. O instalador Setup é redirecionado pela rota `/downloads/nexactcad/windows` para o GitHub Release oficial e seu destino fica centralizado em `src/data/downloads.ts`, podendo ser substituído por `NEXACTCAD_DOWNLOAD_URL` sem alterar as páginas. Nesta etapa o pacote é distribuído manualmente sem assinatura digital, com aviso explícito e atualização automática desativada.

A página informa data, tamanho, requisitos, histórico, SHA-256 e o estado pendente da assinatura digital. Os demais produtos aparecem como estrutura preparada, sem botões que simulem downloads inexistentes.

A apresentação institucional do produto permanece separada em `/nexactcad`. Seus botões de instalação sempre encaminham primeiro para esta Central, preservando requisitos, alertas e verificação de integridade em um único ponto.
