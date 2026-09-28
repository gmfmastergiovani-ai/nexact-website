# NXT-03B.2 — TOP-04 Normalizador de Pontos CSV/TXT

**Status:** concluído; TOP-04 promovido para `available`/indexável após os gates  
**Data:** 28 de setembro de 2026  
**Escopo:** quarta ferramenta produtiva NXT, local-first e sem login  
**Progresso estimado do programa NXT:** 65% — NXT-03B concluído; NXT-03C/CAD-01 é o próximo marco recomendado.

## Resultado

TOP-04 permite colar texto ou selecionar `.csv`/`.txt`, detectar sua estrutura, confirmar ou corrigir o mapeamento, normalizar pontos, visualizar válidos e rejeitados e exportar um novo CSV/TXT. Todo o fluxo ocorre no navegador; arquivo, nome, coordenadas e resultados não são enviados, persistidos ou colocados na URL.

CON-01, CAL-01 e TOP-01 foram preservadas como regressões obrigatórias. Não foram implementados backend, autenticação, banco, upload, analytics, CRS, CAD-01, deploy ou release.

## Modelo canônico

```ts
type CanonicalPoint = {
  id?: string;
  east: number;
  north: number;
  elevation: number;
  description?: string;
  sourceLine: number;
};
```

E/X, N/Y e Z são obrigatórios. Identificador e descrição são opcionais porque NEZ e ENZ não os possuem. A linha de origem é mantida para auditoria de problemas. Colunas extras não entram no modelo: aparecem como desconhecidas, ficam marcadas como `Ignorar explicitamente` e dependem da confirmação do usuário.

E/N são valores cartesianos. A ferramenta não interpreta UTM, datum, CRS, latitude/longitude ou unidades.

## Formatos suportados

| Formato | Ordem                            |
| ------- | -------------------------------- |
| PNEZD   | P, Norte, Leste, cota, descrição |
| PENZD   | P, Leste, Norte, cota, descrição |
| NEZ     | Norte, Leste, cota               |
| ENZ     | Leste, Norte, cota               |

P significa identificador/número, N significa Norte/Y, E significa Leste/X, Z significa elevação/cota e D significa descrição/código. Os mesmos quatro formatos estão disponíveis na exportação.

## Detecção e ambiguidades

A detecção avalia uma amostra limitada e produz delimitador, cabeçalho, quantidade de colunas, separador decimal, mapeamento, candidatos de formato, preview, avisos e confiança.

Delimitadores: vírgula, ponto e vírgula, tabulação e espaço. Espaço só é candidato quando a estrutura é consistente. Arquivos selecionados devem ser UTF-8 válido; BOM é removido. LF, CRLF e CR são aceitos.

Cabeçalhos conhecidos usam aliases explícitos em português e inglês para P/N/E/Z/D. Quando E, N e Z aparecem exatamente uma vez, a confiança pode ser alta. Sem cabeçalho:

- três colunas permanecem ambíguas entre NEZ e ENZ;
- cinco colunas permanecem ambíguas entre PNEZD e PENZD;
- nenhuma heurística por magnitude de coordenadas é aplicada;
- o usuário deve mapear as colunas antes da normalização.

Empate entre delimitadores, coluna desconhecida, quantidade inconsistente e vírgula potencialmente usada como decimal e delimitador geram aviso ou ambiguidade. A exportação recusa vírgula simultaneamente como delimitador e separador decimal.

## Parsing e validação

O parser é próprio, pequeno, determinístico e não executa conteúdo. Ele trata aspas CSV, escape por aspas duplas, BOM, linhas vazias, espaços, negativos, zero e notação científica decimal deliberadamente suportada.

São classificados e associados à linha:

- linha vazia ignorada;
- quantidade incorreta de colunas;
- E/N/Z ausente;
- número inválido, incluindo `NaN` e `Infinity`;
- identificador duplicado;
- identificador inseguro para planilha;
- coluna desconhecida;
- formato/mapeamento ambíguo;
- limite de linha, campo, arquivo, linhas ou tempo.

Linhas inválidas permanecem no relatório de rejeições e nunca entram silenciosamente na exportação.

## Limites

| Limite                     | Valor     |
| -------------------------- | --------- |
| Conteúdo/arquivo UTF-8     | 1 MiB     |
| Linhas físicas             | 5.000     |
| Caracteres por linha       | 4.096     |
| Caracteres por campo       | 512       |
| Budget síncrono de parsing | 500 ms    |
| Linhas no preview          | 10        |
| Precisão de saída          | 0–8 casas |

O arquivo é recusado antes da leitura quando `File.size` excede 1 MiB. A engine reaplica todos os limites, inclusive para texto colado.

## Exportação

O usuário escolhe formato, `.csv` ou `.txt`, delimitador, decimal, cabeçalho e precisão. A engine gera UTF-8 e o adaptador de download acrescenta BOM para interoperabilidade. Quebras de saída usam CRLF.

O resumo informa formato, quantidade exportada, rejeitada e células textuais neutralizadas. A precisão afeta somente a serialização. PNEZD/PENZD sem P ou D exportam campos vazios explícitos; NEZ/ENZ descartam esses campos conforme a ordem escolhida.

## Segurança CSV

Mitigação adotada:

- coordenadas e cotas são sempre números validados e nunca recebem prefixos;
- identificadores iniciados por caracteres de fórmula (`=`, `+`, `-`, `@`) são rejeitados quando não são números válidos;
- descrições iniciadas por esses caracteres recebem apóstrofo de neutralização na exportação;
- escaping CSV ainda protege delimitadores, aspas e quebras de linha;
- a contagem de células neutralizadas aparece no resultado da exportação.

Isso evita mascarar coordenadas e impede exportação silenciosa de identificadores perigosos.

## Privacidade

- arquivo e conteúdo ficam na memória do componente;
- não há `fetch`, upload, backend ou `FormData`;
- não há localStorage, sessionStorage, recentes ou workspace;
- o nome do arquivo é usado transitoriamente apenas para validar `.csv`/`.txt` e não entra no estado;
- limpar/reiniciar remove texto, detecção, mapeamento, preview, rejeições e o valor do input de arquivo;
- analytics permanece desligado e proibido para conteúdo técnico;
- compartilhar inclui somente formato, delimitador, decimal, cabeçalho, precisão e extensão;
- arquivo, nome, linhas, identificadores, coordenadas e resultados nunca entram na URL.

## Performance e decisão sobre Web Worker

A engine e o parser estão em import dinâmico e fora do bundle global. Um golden test constrói 4.999 pontos mais cabeçalho, executa o parser completo e exige conclusão abaixo do budget de 500 ms sem interrupção.

Decisão: **não usar Web Worker neste marco**. Os limites de 1 MiB/5.000 linhas e a evidência automatizada mantêm o processamento síncrono dentro do budget, enquanto o Worker adicionaria protocolo, duplicação de memória e caminhos de erro sem benefício comprovado. Reavaliar se os limites forem ampliados ou medições reais excederem 100 ms de forma recorrente.

## Arquitetura e bundle

```text
ToolShell (Server Component)
└── Top04Tool (Client Component, chunk específico)
    ├── constants/types/share (contratos leves)
    └── loadTop04Engine()
        └── import("./engine") somente ao analisar/normalizar/exportar
            ├── detecção
            ├── parser/validação
            └── serialização segura
```

O catálogo, a rota e a UI não importam a engine diretamente. No build do gate, a UI ficou em chunk próprio de aproximadamente 70 KB e o parser/engine em chunk lazy de aproximadamente 8 KB. Não foi adicionada biblioteca de parsing.

## Corpus anonimizado e golden tests

O corpus em `tests/fixtures/top-04/` contém:

- PNEZD com ponto e vírgula e decimal vírgula;
- PENZD tabulado;
- NEZ sem cabeçalho e separado por espaço;
- ENZ com cabeçalho e vírgula;
- BOM e CRLF;
- duplicata;
- coordenadas ausentes, número inválido e coluna faltante;
- coluna extra;
- vírgula deliberadamente ambígua;
- `NaN`, `Infinity`, identificador e descrição adversariais;
- golden PNEZD independente para comparação de saída.

Os testes cobrem detecção, confirmação manual, quatro formatos, negativos, zero, notação científica, mapping inválido, rejeições, round-trip, encoding, BOM, quebras de linha, CSV injection, limites e falha recuperável por tempo.

## Interface e acessibilidade

Fluxo implementado: **Entrada → Detecção → Conferência/Mapeamento → Preview/Validação → Configuração de saída → Exportação**.

Textarea, file input, selects, checkboxes e botões são nativos e rotulados. Detecção ambígua aparece textualmente; o usuário confirma cada coluna. Preview usa tabela semântica dentro de scroll horizontal próprio; rejeições mostram número e motivo. Ações de copiar e compartilhar não incluem coordenadas.

Desktop 1440×900 e mobile 390×844 foram verificados. Um overflow de página causado pela largura mínima da tabela foi encontrado no QA e corrigido com `min-width: 0` no item principal do `ToolShell`; após a correção, o documento móvel ficou restrito a 375 px e somente a tabela preservou seu scroll interno. O fluxo de confirmação funciona por teclado.

## SEO e disponibilidade

- canonical: `/tools/normalizador-pontos-csv-txt`;
- metadata específica e `WebApplication` JSON-LD;
- conteúdo visível documenta formatos, ambiguidades, limites, segurança e privacidade;
- TOP-04 entra em catálogo, categoria e sitemap somente com `NXT_ENABLED=true`;
- CAD-01 e as outras candidatas permanecem não disponíveis e não indexáveis.

## Verificações finais

| Verificação                   | Resultado                                                                 |
| ----------------------------- | ------------------------------------------------------------------------- |
| Testes TOP-04                 | PASS — 33/33                                                              |
| Quatro ferramentas produtivas | PASS — 146/146                                                            |
| Testes NXT                    | PASS — 172/172                                                            |
| Lint                          | PASS — zero erro/warning                                                  |
| Typecheck                     | PASS                                                                      |
| Prettier do escopo            | PASS                                                                      |
| Build com `NXT_ENABLED=true`  | PASS — 144 páginas; rotas `/tools` presentes                              |
| Suíte global                  | 586 passaram, 34 pulados e uma falha externa preexistente                 |
| Bundle                        | PASS — UI ~70 KB; parser/engine lazy ~8 KB; nenhuma dependência pesada    |
| Performance próximo do limite | PASS — 4.999 pontos dentro do budget de 500 ms                            |
| Desktop 1440×900              | PASS — entrada, detecção, preview, rejeições e exportação                 |
| Mobile 390×844                | PASS após correção — sem overflow do documento; tabela com scroll próprio |
| Teclado                       | PASS — confirmação e normalização por Enter                               |
| Console/overlay               | PASS — nenhum warning/error e nenhum overlay                              |

## Gate de disponibilidade

Decisão: **`available` e indexável**, condicionada à flag global `NXT_ENABLED` e sem deploy. Formatos, ambiguidade, lazy loading, corpus, rejeições, exportação, CSV injection, limites, privacidade, performance, SEO, browser e regressões foram aprovados.

A única falha global continua em `tests/integration/beyond-discovery-account.test.ts`, caso `legacyTestEntitlement` (`true` esperado, `false` recebido). É externa e preexistente; nenhum arquivo de Beyond Discovery foi alterado pelo TOP-04.

## Arquivos do marco

- `src/modules/tools/tools/top-04/`: tipos, limites, share, loader, engine e UI;
- `src/modules/tools/catalog/ToolShell.tsx`: montagem dinâmica e correção responsiva;
- `src/modules/tools/catalog/registry.ts`: promoção controlada;
- `src/app/tools/[toolSlug]/page.tsx`: JSON-LD específico;
- `tests/fixtures/top-04/`: corpus anonimizado e golden output;
- `tests/tools/top-04-engine.test.ts`: detecção, parsing, validação e exportação;
- `tests/tools/top-04-integration.test.ts`: UI, privacidade, lazy loading, SEO e performance;
- `tests/tools/nxt-foundation.test.ts`: disponibilidade, canonical e sitemap;
- `docs/NXT-03B-TOP-04.md`: este registro.

## Riscos e próximos passos

1. CSV/TXT é um ecossistema aberto; formatos fora do corpus devem continuar exigindo mapeamento ou evolução explícita.
2. O parser não detecta encodings legados como Windows-1252; conversão para UTF-8 é necessária.
3. Espaço como delimitador não suporta descrição livre não delimitada de forma inequívoca.
4. A ferramenta não identifica unidade, CRS ou plausibilidade topográfica.
5. A política de fórmula deve ser reavaliada com importadores reais antes de alegar compatibilidade ampla.
6. A falha externa de Beyond Discovery impede declarar a suíte global integralmente verde.

Próximo passo recomendado: fechar **NXT-03B** como concluído e iniciar **NXT-03C — CAD-01 Inspetor DXF**, mantendo as quatro ferramentas publicadas como regressão obrigatória e o futuro parser DXF fora do bundle global.
