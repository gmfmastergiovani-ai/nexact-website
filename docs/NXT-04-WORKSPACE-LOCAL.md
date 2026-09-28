# NXT-04 — Workspace Local

**Status:** concluído (100%)  
**Data:** 28 de setembro de 2026  
**Escopo:** favoritos, ferramentas recentes e preferências não sensíveis no navegador, sem conta, backend ou sincronização  
**Progresso estimado do programa NXT:** 88%

## Resultado

O NEXACT Tools passa a oferecer um workspace local e anônimo sobre o catálogo e as cinco ferramentas da primeira onda. A experiência continua útil sem login e sem `localStorage`: quando a persistência está indisponível, as ações funcionam em memória durante a página aberta.

Não foram adicionados autenticação, NEXACT ID, banco, API, sincronização, histórico de operações, presets técnicos, upload, analytics, ferramenta nova, deploy ou release. Entradas e resultados das cinco engines permanecem sob os contratos de privacidade da Onda 1.

## Experiência entregue

### Favoritos

- estrela em todos os cards do catálogo;
- ação textual na página individual de cada ferramenta;
- `aria-pressed`, nome acessível contextual e operação completa por teclado;
- filtro `Todas` / `Favoritas` integrado à busca, categoria e status;
- persistência apenas do slug da ferramenta;
- remover um favorito atualiza todas as instâncias que usam o store compartilhado.

### Usadas recentemente

- seção `Usadas recentemente` somente quando há conteúdo;
- limite de dez ferramentas, ordem MRU e deduplicação por slug;
- nova execução válida move a ferramenta para o início;
- ação `Limpar recentes` separada dos favoritos;
- visita à rota não registra uso;
- análise preliminar do TOP-04 não registra uso: somente uma normalização válida;
- seleção inválida, arquivo inválido ou falha de engine não registra uso.

Integrações de sucesso:

| Ferramenta | Evento que registra uso                                    |
| ---------- | ---------------------------------------------------------- |
| CON-01     | conversão concluída sem erro                               |
| CAL-01     | cálculo concluído sem erro                                 |
| TOP-01     | COGO direta ou inversa concluída sem erro                  |
| TOP-04     | normalização com ao menos um ponto válido e sem erro fatal |
| CAD-01     | inspeção de DXF concluída com relatório válido             |

### Preferências

A única preferência aprovada neste marco é `catalogDensity`, com os valores `comfortable` e `compact`. Ela é específica do NXT, altera apenas a densidade dos cards e pode ser redefinida.

Precisão e unidade linear globais foram deliberadamente adiadas: os cinco domínios não compartilham uma semântica segura para esses defaults, e forçá-los agora poderia produzir comportamento inesperado nas ferramentas.

O catálogo também oferece `Limpar dados locais do NXT`, explicitamente limitado às chaves conhecidas `nxt:local-state:v1` e `nxt:local-state:v2`. Nenhum dado dos demais produtos ou do site entra nessa limpeza.

## Schema, namespace e allowlist

O NXT-04 evolui o contrato para `NXT_LOCAL_STATE_VERSION = 2` e usa a chave exclusiva:

```text
nxt:local-state:v2
```

Documento persistido:

```ts
type NxtLocalState = {
  version: 2;
  favorites: string[];
  recent: Array<{
    toolSlug: string;
    usedAt: string;
  }>;
  preferences: {
    catalogDensity: "comfortable" | "compact";
  };
};
```

Allowlist efetiva:

1. versão do schema;
2. slug de ferramenta favorita;
3. slug de ferramenta usada recentemente;
4. timestamp ISO da execução válida;
5. densidade visual aprovada.

Campos desconhecidos são descartados na leitura em memória e nunca passam a fazer parte do estado tipado. Valores técnicos, coordenadas, nomes ou conteúdo de arquivo, conteúdo CSV/DXF, inputs, outputs, resultados e parâmetros de compartilhamento não existem no schema.

## Versionamento e recuperação

A versão 2 usa uma chave nova, portanto o documento v1 permanece intocado nas leituras e gravações comuns. Ele só é removido se o usuário acionar explicitamente `Limpar dados locais do NXT`. Não há migração silenciosa porque as preferências genéricas do protótipo v1 (`precision`, `unitSystem` e `locale`) não têm semântica global aprovada no NXT-04.

Política para evoluções futuras:

- mudança compatível: parser allowlisted pode preencher um default documentado;
- mudança incompatível: nova versão e nova chave;
- migração: somente com função explícita, testes de ida/volta e preservação do documento anterior até confirmação de sucesso;
- nunca apagar ou sobrescrever documento inválido durante uma simples leitura.

JSON corrompido, schema inválido ou versão incompatível resultam no estado default em memória. A leitura não remove nem regrava o valor original. Falha de acesso, quota ou bloqueio de storage mantém o store em memória e não afeta a execução das ferramentas.

O store é único no runtime do navegador, usa `useSyncExternalStore` e reage ao evento nativo `storage`. Isso mantém cards, página individual e outras abas coerentes sem criar um provider global ou uma segunda infraestrutura de estado.

## SSR e hidratação

- o servidor renderiza busca, categorias, filtros, os 28 cards e controles do workspace com snapshot neutro;
- favoritos e recentes não são lidos durante SSR;
- `getServerSnapshot` é estável e não usa APIs do navegador;
- após hidratação, o snapshot local substitui o neutro sem bloquear o catálogo;
- usuários novos não veem seção vazia de recentes;
- a preferência default preserva o layout anterior;
- teste de renderização server-side e smoke no navegador não registraram erro de hidratação.

## Privacidade

A auditoria conjunta confirmou:

- uma única referência operacional a `window.localStorage`, no adapter do hook;
- nenhuma chamada `fetch`, API, banco ou backend no workspace;
- nenhuma chamada de analytics criada pelo NXT-04;
- `recordRecent` recebe cinco slugs literais, nunca dados de formulário, arquivo ou resultado;
- catálogo e página individual persistem somente slug;
- timestamp registra quando a ferramenta foi usada, não o que foi processado;
- arquivo, nome de arquivo, CSV, DXF, coordenadas e resultados não entram no estado local.

## Responsividade e acessibilidade

- desktop a 1440 px: conteúdo íntegro, `scrollWidth` igual a `clientWidth` e nenhum erro/warning de console;
- mobile a 390 px: reflow em uma coluna, controles alcançáveis e nenhum overflow global (`375/375` medidos no viewport útil);
- categorias e recentes usam overflow horizontal contido e intencional;
- favoritos e escopo expõem estado pressionado;
- feedback do workspace usa região `role="status"` com `aria-live="polite"`;
- busca, filtros, favoritos e recentes foram operados por teclado;
- foco visível segue os tokens existentes do design system.

A automação disponível não expôs um controle confiável para afirmar zoom nativo exatamente em 200%. A inspeção de reflow estreito foi aprovada, mas o P1 humano de zoom 200% permanece aberto para publicação.

## Performance e bundle

Nenhuma dependência foi adicionada. Uma primeira inspeção detectou Zod no caminho client do catálogo; a validação deste schema pequeno foi substituída por parser manual fechado e testado, removendo esse custo do catálogo.

Build final com `NXT_ENABLED=true`:

| Item                                                     | Tamanho sem compressão | Resultado                                                       |
| -------------------------------------------------------- | ---------------------: | --------------------------------------------------------------- |
| chunk específico do catálogo NXT                         |               19.191 B | sem engines e sem Zod                                           |
| chunk específico compartilhado das páginas de ferramenta |               89.768 B | +4.983 B (+5,9%) versus NXT-03G, incluindo workspace e favorito |
| CON-01 engine                                            |                3.554 B | lazy, inalterado                                                |
| CAL-01 engine                                            |                6.437 B | lazy, inalterado                                                |
| TOP-01 engine                                            |                7.787 B | lazy, inalterado                                                |
| TOP-04 engine                                            |                8.452 B | lazy, inalterado                                                |
| CAD-01 parser                                            |               10.258 B | lazy, inalterado                                                |

Os cinco hashes de engine não aparecem no manifesto de `/tools`. O catálogo não carrega cálculo, normalizador ou parser DXF. O build gerou 144 páginas e preservou as três famílias dinâmicas `/tools`.

## Verificações

| Verificação                     | Resultado                                                                                           |
| ------------------------------- | --------------------------------------------------------------------------------------------------- |
| Testes NXT                      | PASS — 207/207 em 16 arquivos                                                                       |
| Testes específicos NXT-04       | PASS — 11/11                                                                                        |
| Regressão das cinco ferramentas | PASS — 165/165 em 10 arquivos                                                                       |
| Lint                            | PASS — zero warning                                                                                 |
| Typecheck                       | PASS                                                                                                |
| Prettier do escopo NXT-04       | PASS                                                                                                |
| Prettier global                 | falha externa ao escopo — 321 arquivos preexistentes, majoritariamente evidências BD; não alterados |
| Build com NXT ativo             | PASS — 144 páginas                                                                                  |
| Suíte global                    | 621 passaram, 34 pulados e uma falha externa conhecida                                              |
| Browser desktop                 | PASS — 1440 px, sem overflow global e sem console error/warning                                     |
| Browser mobile                  | PASS — 390 px, sem overflow global                                                                  |
| SSR                             | PASS — catálogo completo com snapshot neutro em teste Node                                          |
| Hidratação                      | PASS — reloads com estado persistido, sem overlay ou erro de console                                |
| Bundle/lazy                     | PASS — engines ausentes do manifesto do catálogo                                                    |

O smoke no navegador também confirmou:

- favorito por teclado, filtro e persistência após reload;
- densidade compacta persistida após reload;
- visita ao CON-01 sem criação de recente;
- conversão válida criando a seção de recentes;
- limpeza de recentes removendo a seção;
- página individual com ação acessível de favorito.

## Regressão da Onda 1

| Ferramenta | Estado após NXT-04                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------- |
| CON-01     | engine, share, precisão e inversão preservados; recente após sucesso                           |
| CAL-01     | modos, sinais, precisão e share preservados; recente após sucesso                              |
| TOP-01     | direta, inversa, DMS e quadrantes preservados; recente após sucesso                            |
| TOP-04     | colagem, arquivo, correção, preview e exportação preservados; recente após normalização válida |
| CAD-01     | seleção, drag-and-drop, inspeção, relatório e reset preservados; recente após relatório válido |

## Arquivos do marco

Criados:

- `src/modules/tools/catalog/ToolFavoriteButton.tsx`;
- `tests/tools/nxt-workspace-local.test.ts`;
- `docs/NXT-04-WORKSPACE-LOCAL.md`.

Alterados:

- `src/modules/tools/framework/contracts.ts`;
- `src/modules/tools/framework/local-state.ts`;
- `src/modules/tools/framework/useNxtLocalState.ts`;
- `src/modules/tools/catalog/ToolCatalog.tsx`;
- `src/modules/tools/catalog/ToolCard.tsx`;
- `src/modules/tools/catalog/ToolShell.tsx`;
- os cinco componentes produtivos `Con01Tool.tsx`, `Cal01Tool.tsx`, `Top01Tool.tsx`, `Top04Tool.tsx` e `Cad01Tool.tsx`;
- `tests/tools/nxt-framework-state-actions.test.ts`.

## P1s anteriores à publicação

Os três P1s do NXT-03G permanecem separados do gate de implementação do NXT-04:

1. homologar drag-and-drop com arquivo real em TOP-04 e CAD-01;
2. homologar zoom nativo exatamente em 200%;
3. abrir e conferir visualmente o arquivo exportado pelo TOP-04.

O file chooser real de TOP-04 e CAD-01 já havia sido aprovado no NXT-03G. Neste marco não houve nova alegação sobre drag-and-drop real nem sobre o conteúdo visual do download. Portanto, NXT-04 concluído não significa release-ready.

## Falha externa preservada

`tests/integration/beyond-discovery-account.test.ts`, caso `legacyTestEntitlement`, continua falhando com `true` esperado e `false` recebido. O baseline anterior registrava a mesma falha. O NXT-04 não modifica Beyond Discovery.

## Gate do marco

- [x] favoritos visíveis, persistentes e removíveis;
- [x] recentes limitados, deduplicados, ordenados e limpáveis;
- [x] recente representa execução válida, não pageview;
- [x] preferência não sensível útil, persistente e redefinível;
- [x] schema v2 fechado e versionado;
- [x] recuperação de corrupção e fallback em memória;
- [x] SSR útil e hidratação sem erro conhecido;
- [x] zero dado técnico sensível persistido;
- [x] nenhuma engine no catálogo;
- [x] cinco ferramentas sem regressão atribuível ao NXT-04;
- [x] documentação e testes do marco;
- [ ] P1s humanos de publicação — deliberadamente externos a este gate.

**Decisão:** `NXT_04_APPROVED`. O workspace local está apto a integrar a próxima etapa técnica, mas a publicação continua condicionada aos três P1s humanos do NXT-03G e ao hardening final.

## Próximo marco recomendado

Prosseguir para **NXT-05 — Integrações e contratos de interoperabilidade**, ainda sem acoplar o workspace local a conta ou nuvem. Prioridades:

1. contratos explícitos para abrir/exportar no NexactCAD sem transmitir dados implicitamente;
2. capability detection e fallbacks para integrações desktop;
3. definição de limites entre share, exportação e handoff;
4. threat model de integrações e arquivos;
5. em paralelo ao gate de release, fechar os três P1s humanos já conhecidos.
