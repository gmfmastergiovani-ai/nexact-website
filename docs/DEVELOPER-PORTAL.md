# P16 — Portal do Desenvolvedor NEXACT

O Portal do Desenvolvedor é a fonte oficial de documentação técnica da Plataforma NEXACT.

Ele centraliza guias, referência de APIs, arquitetura, versionamento, histórico de alterações e índice pesquisável para a equipe NEXACT e futuras integrações externas.

## Rotas

- `/desenvolvedores`
- `/desenvolvedores/api`
- `/desenvolvedores/guias`
- `/desenvolvedores/arquitetura`

## Endpoint versionado

- `GET /api/v1/developer-portal`

Parâmetros:

- `q`: pesquisa textual opcional.

Retorna:

- metadados do portal;
- endpoints documentados;
- guias;
- arquitetura;
- versões;
- changelog;
- índice de pesquisa.

## Conteúdo central

Fonte de dados:

```txt
src/data/developer-portal.ts
```

Esse arquivo concentra:

- `developerApiEndpoints`
- `developerGuides`
- `developerArchitecture`
- `developerDocVersions`
- `developerChangelog`
- `searchDeveloperContent`

## APIs documentadas

O portal cobre inicialmente:

- NEXACT ID
- Usuários
- Organizações
- Produtos
- Licenciamento
- Dispositivos
- Downloads
- Releases
- Feedback
- Administração
- Observabilidade

Cada endpoint descreve:

- URL;
- método HTTP;
- descrição;
- parâmetros;
- corpo da requisição quando aplicável;
- estrutura de resposta;
- códigos HTTP;
- exemplo de sucesso;
- exemplo de erro.

## Guias

Guias publicados:

- Primeiros passos
- Fluxo de autenticação
- Fluxo de licenciamento
- Gerenciamento de dispositivos
- Fluxo de atualização
- Fluxo administrativo

## Arquitetura

O portal documenta:

- visão geral da Plataforma NEXACT;
- componentes principais;
- autenticação;
- autorização;
- modelo de dados;
- organização dos módulos.

## Versionamento

Versão atual:

```txt
v1
```

O versionamento registra:

- compatibilidade;
- data de publicação;
- versão mais recente;
- histórico de alterações.

## Pesquisa

A pesquisa funciona por query string:

```txt
/desenvolvedores?q=licenciamento
/api/v1/developer-portal?q=downloads
```

A busca consulta guias, arquitetura e endpoints documentados.

## Integrações

Integra com:

- APIs Centrais;
- OpenAPI;
- NEXACT Admin;
- Sistema de Releases;
- documentação técnica existente em `docs/`.

## Evolução futura

- documentação gerada automaticamente a partir de OpenAPI;
- documentação pública para parceiros;
- exemplos em múltiplas linguagens;
- SDKs oficiais;
- changelog automático por release;
- autenticação para documentação interna sensível.
