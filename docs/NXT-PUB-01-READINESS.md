# NXT-PUB-01 — Readiness, Hardening e Gate de Publicação

**Data:** 28 de setembro de 2026  
**Decisão:** `NXT_READY_FOR_PUBLICATION`  
**Conclusão estimada do marco:** 100%  
**Progresso estimado do programa NXT:** 98%  
**Escopo:** NEXACT Tools, cinco ferramentas da Onda 1 e Workspace Local  
**Publicação executada:** não

## Resumo executivo

O NEXACT Tools está funcionalmente consolidado, com catálogo, Workspace Local e as cinco ferramentas da Onda 1 verdes nos gates automatizados e na homologação humana em Chrome e Microsoft Edge. Os P1-A, P1-B e P1-C estão fechados. Um defeito de foco do skip link foi encontrado e corrigido no layout compartilhado.

A auditoria também encontrou um P0 novo e objetivo no stack compartilhado: Next.js 16.2.10 estava dentro das faixas de duas vulnerabilidades críticas de execução remota. Next.js e `eslint-config-next` foram atualizados para 16.3.3, versão corrigida indicada pelos advisories, e os builds com NXT desligado e ligado passaram. A nova auditoria contém zero vulnerabilidades críticas.

A homologação humana posterior confirmou PASS em Chrome e Microsoft Edge para drag-and-drop real originado do sistema operacional, TOP-04, CAD-01, navegação NXT e zoom nativo exatamente em 200%. As versões exatas dos navegadores não foram coletadas durante a sessão; essa ausência documental não invalida a evidência funcional confirmada pelo responsável e permanece como melhoria de matriz, sem P1 funcional aberto.

O release candidate documental **NEXACT Tools v1.0.0-rc.1** está preparado. Não foi criado tag, release, deploy ou ativação em produção.

## Matriz da primeira versão

| Ferramenta | Smoke de navegador                                                                   | Regressão automatizada | Privacidade                                                                | Estado para publicação |
| ---------- | ------------------------------------------------------------------------------------ | ---------------------- | -------------------------------------------------------------------------- | ---------------------- |
| CON-01     | conversão, inversão, 3 casas e share com confirmação de link copiado                 | PASS                   | share escalar somente por ação explícita; sem backend/storage técnico      | pronta para publicação |
| CAL-01     | modo H+V, sinal negativo, precisão e share                                           | PASS                   | share escalar explícito; sem analytics técnico                             | pronta para publicação |
| TOP-01     | direta DMS a 90°, inversa no quadrante SO, azimute, DMS e rumo                       | PASS                   | coordenadas/resultados fora de URL, storage, analytics e backend           | pronta para publicação |
| TOP-04     | arquivo real, preview, rejeições, normalização, exportação, mitigação e reimportação | PASS                   | processamento local; arquivo, nome e conteúdo não persistidos/transmitidos | pronta para publicação |
| CAD-01     | DXF real válido, DXF truncado, erro recuperável e segundo DXF válido                 | PASS                   | arquivo, nome, layers, blocos, textos e coordenadas ficam locais           | pronta para publicação |

O catálogo continua com exatamente cinco ferramentas `available` e 23 indisponíveis/não indexáveis. As cinco publicadas são `free-anonymous` e `client`.

## P1s humanos

### P1-A — arquivos e drag-and-drop — PASS

| Evidência                             | TOP-04                                           | CAD-01                                                                               |
| ------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------ |
| file chooser real                     | PASS no navegador local com `adversarial.csv`    | PASS no navegador local com `blocks-ac1032.dxf`, `truncated.dxf` e `minimal-r12.dxf` |
| processamento válido                  | PASS                                             | PASS — versão, unidade, entidades, layers e bloco exibidos                           |
| erro recuperável                      | PASS — linhas perigosas/não numéricas rejeitadas | PASS — truncamento diagnosticado sem travar a página                                 |
| segundo arquivo                       | PASS — artefato exportado reimportado            | PASS — válido → malformado → outro válido                                            |
| ausência de upload/backend            | PASS por source gate, network gate e suíte       | PASS por source gate, network gate e suíte                                           |
| drag-and-drop de arquivo do SO        | PASS em Chrome e Edge                            | PASS em Chrome e Edge                                                                |
| limpar/reset visual em navegador alvo | PASS                                             | PASS                                                                                 |

O responsável pela homologação confirmou que os arquivos vieram efetivamente do sistema operacional por gesto de drag-and-drop, sem file chooser, evento sintético ou emulação. No TOP-04 também foi aprovado o caso sem cabeçalho com delimitador `;`, decimal `,`, mapeamento manual P/N/E/Z/D e resultado de três pontos válidos e zero rejeitados.

### P1-B — zoom nativo 200% e cross-browser — PASS

O responsável pela homologação confirmou PASS em Chrome e Microsoft Edge, com zoom nativo exatamente em 200%, no catálogo e nas cinco ferramentas. Navegação, conteúdo, controles, tabelas/rolagem, foco, teclado e operação funcional permaneceram utilizáveis, sem overflow global ou sobreposição reportada. As versões exatas não foram coletadas e não são inferidas neste documento.

### P1-C — exportação real TOP-04 — PASS

**PASS.** O TOP-04 processou um conjunto adversarial, exportou arquivo real no Chrome e o artefato foi aberto em bytes e reimportado:

| Propriedade   | Resultado observado                                            |
| ------------- | -------------------------------------------------------------- |
| extensão      | `.csv`                                                         |
| tamanho       | 73 bytes                                                       |
| encoding/BOM  | UTF-8, bytes iniciais `EF BB BF`                               |
| delimitador   | `;`                                                            |
| decimal       | `.`                                                            |
| cabeçalho     | `P;N;E;Z;D`                                                    |
| ordem         | PNEZD                                                          |
| precisão      | 3 casas                                                        |
| linhas        | uma válida exportada; três inválidas rejeitadas                |
| neutralização | descrição iniciada por fórmula exportada com apóstrofo seguro  |
| reimportação  | uma linha válida, zero rejeitada, valores 11/21/31 preservados |

Conteúdo técnico observado, representado aqui apenas de forma sintética:

```csv
P;N;E;Z;D
2;11.000;21.000;31.000;'=HYPERLINK(https://example.invalid)
```

### Melhoria de orientação TOP-04

No estado ambíguo, a etapa agora apresenta o título **“Confirme as colunas”** e explica em linguagem direta que o arquivo não contém informação suficiente para distinguir automaticamente Norte (N) e Leste (E). A pessoa deve conferir cada `Coluna N` nos seletores já associados visualmente e acionar **“Confirmar e normalizar”**. Engine, detecção, formatos, segurança, resultados e confirmação obrigatória permanecem inalterados; N/E não são inferidos.

## UX, responsividade e acessibilidade

### Chrome desktop e mobile

Rotas inspecionadas:

- `/tools`;
- `/tools/categoria/topografia-geodesia`;
- as cinco rotas publicadas.

Resultados:

- desktop 1440×900: `scrollWidth === clientWidth` nas sete rotas;
- mobile 390×844: viewport útil 375 px e `scrollWidth === clientWidth` nas sete rotas;
- 44 a 106 elementos focáveis, conforme a rota, sem perda estrutural;
- cabeçalhos, breadcrumb, catálogo, filtros, cards e ações permaneceram operáveis;
- tabelas técnicas usam contêiner próprio `overflow-x-auto` e largura mínima, sem criar overflow global;
- mensagens de erro usam `alert`; avisos e feedbacks usam regiões vivas;
- campos possuem labels e agrupamentos semânticos;
- o primeiro `Tab` chega ao skip link.

### Correção do marco

O skip link mudava o fragmento para `#conteudo-principal`, mas o `main` não era focável. O layout raiz recebeu `tabIndex={-1}`, mantendo o destino fora da ordem normal de tabulação e permitindo foco programático/nativo após ativação. O contrato foi adicionado ao gate NXT-PUB-01. No build final de produção, o primeiro `Tab` focou o link e `Enter` transferiu o foco para `MAIN#conteudo-principal`, sem erro ou warning de console.

### Movimento reduzido e contraste

- o NXT herda tokens de foco e contraste do design system;
- não há animação funcional indispensável para usar as ferramentas;
- transições existentes são cosméticas e não escondem estado ou resultado;
- nenhuma falha de contraste foi encontrada na inspeção visual, mas não foi executado auditor colorimétrico automatizado dedicado neste marco.

## Segurança

### P0 corrigido — Next.js

O audit inicial encontrou duas vulnerabilidades críticas em Next.js 16.2.10:

- [GHSA-p293-qw3h-jr36](https://github.com/advisories/GHSA-p293-qw3h-jr36), RCE não autenticada em servidores Windows;
- [GHSA-2xp9-vwfh-vxw4](https://github.com/advisories/GHSA-2xp9-vwfh-vxw4), RCE na otimização AVIF.

Ambos os advisories indicam 16.3.3 como versão corrigida. O projeto foi atualizado para Next.js 16.3.3 e `eslint-config-next` 16.3.3. Build, typecheck, lint e testes NXT passaram após a atualização. O audit de produção passou de 17 vulnerabilidades — uma crítica, 11 altas e cinco moderadas — para 14 — zero críticas, oito altas e seis moderadas.

### Threat model TOP-04

| Ameaça                     | Controles                                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------------------- |
| arquivo grande/DoS         | máximo 1 MiB, 5.000 linhas, 4.096 caracteres por linha, 512 por campo e 500 ms                           |
| encoding/estrutura ambígua | UTF-8, detecção com confiança e confirmação explícita de delimitador, decimal, cabeçalho e colunas       |
| números não finitos        | `NaN`/`Infinity` rejeitados                                                                              |
| CSV/formula injection      | identificador perigoso rejeitado; descrição iniciada por `=`, `+`, `-` ou `@` neutralizada na exportação |
| conteúdo ativo/XSS         | texto renderizado por React; sem `innerHTML`/`dangerouslySetInnerHTML` no fluxo                          |
| exfiltração                | sem `fetch`, XHR, `FormData`, beacon, backend ou analytics técnico                                       |
| persistência acidental     | arquivo, nome, texto, pontos e resultado fora do schema local                                            |
| URL/share                  | compartilha URL base e configuração segura; conteúdo/linhas não entram no link                           |

### Threat model CAD-01

| Ameaça                            | Controles                                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| arquivo grande/complexidade       | 2 MiB, 100.000 grupos, 25.000 entidades, 1.000 layers, 1.000 blocos, linha/valor de 4.096, 750 ms e estimativa de 64 MiB |
| DXF binário/malformado            | binário recusado; grupos truncados/malformados geram diagnóstico recuperável                                             |
| subset interpretado como completo | entidades marcadas como interpretadas, parciais ou desconhecidas; extents declaram completude                            |
| conteúdo ativo/XSS                | strings DXF são texto React; nenhum conteúdo é executado como HTML/script                                                |
| exfiltração                       | sem upload, fetch, XHR, storage técnico, URL técnica ou analytics                                                        |
| cópia/exportação                  | relatório derivado exclui nomes, textos e coordenadas                                                                    |
| integração desktop                | botão permanece desabilitado; nenhum protocolo, WebSocket, postMessage ou adapter NexactCAD foi criado                   |

### Dependências residuais

O audit de produção ainda informa oito vulnerabilidades altas e seis moderadas. As altas pertencem ao grafo Prisma (`prisma`, `@prisma/dev`, Hono/streams/`mysql2` e utilitários). O NXT não importa Prisma, não chama backend e não configura MySQL; portanto não foi demonstrado caminho de exploração originado pelas rotas NXT. O advisory moderado remanescente de Next.js está sem correção disponível no audit atual.

Classificação neste gate: P2 compartilhado de plataforma, com reavaliação obrigatória antes de qualquer expansão server-side do NXT. Não executar `npm audit fix --force` sem análise de compatibilidade.

## Privacidade e mapa de dados

| Superfície | Processa                                        | Persiste             | Compartilha/URL                              | Rede/backend |
| ---------- | ----------------------------------------------- | -------------------- | -------------------------------------------- | ------------ |
| CON-01     | valor e unidades em memória                     | não                  | escalares somente após Share                 | não          |
| CAL-01     | grandezas geométricas em memória                | não                  | escalares somente após Share                 | não          |
| TOP-01     | coordenadas, distância e azimute em memória     | não                  | somente modo/formato/unidade/precisão        | não          |
| TOP-04     | conteúdo CSV/TXT e pontos em memória            | não                  | conteúdo nunca; URL base/configuração segura | não          |
| CAD-01     | bytes DXF e relatório em memória                | não                  | apenas link base; export derivado            | não          |
| Workspace  | slugs favoritos/recentes, timestamp e densidade | `nxt:local-state:v2` | não                                          | não          |

Confirmações:

- nenhum nome de arquivo, conteúdo CSV/DXF, coordenada ou resultado técnico entra em analytics;
- analytics NXT permanece desligado (`collectionEnabled: false`, retenção zero);
- não há cookies NXT;
- o schema local é allowlisted e ignora/rejeita campos desconhecidos;
- share de TOP-01/TOP-04/CAD-01 não transporta dados técnicos brutos;
- logs das cinco UIs não usam `console.log/info/warn/error` para dados de entrada.

## Observabilidade

O repositório possui observabilidade e telemetria server-side, porém integrá-las ao NXT exigiria consentimento, contrato durável e desenho de payload. Para não transformar arquivos, coordenadas, inputs ou resultados em telemetria acidental, a coleta client-side continua desligada.

Baseline seguro deste release:

- health/runtime existentes da plataforma;
- logs de build e falhas de rota sem payload de ferramenta;
- scanner de segredos;
- testes de privacidade que impedem rede/log/storage técnico nas UIs;
- auditoria periódica de dependências.

Eventos NXT agregados ou relatórios de erro client-side permanecem adiados até haver consentimento, retenção e transporte aprovados. Isso é P2 e não bloqueia a utilidade local-first.

## Performance e bundle

Build final com NXT ativo, tamanhos sem compressão:

| Item                             |  Bytes | Situação                                                           |
| -------------------------------- | -----: | ------------------------------------------------------------------ |
| catálogo NXT                     | 19.191 | sem engines/parsers                                                |
| UI compartilhada das ferramentas | 90.956 | +1.188 B versus NXT-04 após atualização do Next; diferença pequena |
| CON-01 engine                    |  3.554 | lazy                                                               |
| CAL-01 engine                    |  6.437 | lazy                                                               |
| TOP-01 engine                    |  7.787 | lazy                                                               |
| TOP-04 engine                    |  8.452 | lazy                                                               |
| CAD-01 parser                    | 10.258 | lazy                                                               |

O manifesto de `/tools` contém o chunk do catálogo, mas nenhum dos cinco chunks de engine/parser. As páginas públicas continuam server-renderizadas e úteis antes do executor. Nenhuma dependência foi adicionada ao NXT; a mudança de dependência foi o patch de segurança do framework.

## SEO e indexação

Com `NXT_ENABLED=true`, a inspeção em Chrome confirmou:

- canonical absoluto correto em `/tools`, categoria testada e cinco ferramentas;
- `robots` por página como `index, follow` somente nas rotas publicadas;
- um JSON-LD no catálogo/categoria e dois nas ferramentas (página + software/tool);
- título e H1 únicos e coerentes;
- breadcrumb nas categorias/ferramentas;
- metodologia, limitações e privacidade específicas por ferramenta;
- sitemap com catálogo, quatro categorias que possuem ferramenta publicada e cinco ferramentas;
- nenhuma rota de fixture/teste/interna no sitemap.

Com flag ausente, vazia, falsa ou inválida:

- a função server-side falha fechada;
- navegação não anuncia Tools;
- metadata marca não indexável;
- sitemap omite todas as rotas NXT;
- robots bloqueia `/tools`;
- as páginas retornam not found em runtime.

## Feature flag, ativação e rollback

Autoridade única: `NXT_ENABLED` via `src/server/config/feature-flags.ts`.

Valores verdadeiros: `1`, `true`, `yes`, `on`, sem diferenciar caixa e após trim. Qualquer outro valor, ausência ou string vazia resulta em `false`. Não existe `NEXT_PUBLIC_NXT_ENABLED`, fallback remoto ou flag client-side.

### Procedimento de ativação — não executado

1. revisar o registro aprovado dos P1-A, P1-B e P1-C;
2. revisar diff e aprovar RC;
3. configurar `NXT_ENABLED=true` no ambiente de build e runtime destinado à publicação;
4. gerar build limpo e executar suite/gates;
5. publicar somente com autorização explícita;
6. verificar `/tools`, cinco rotas, `robots.txt`, `sitemap.xml`, canonical e navegação;
7. monitorar erros de rota, 404 e indicadores técnicos sem payload sensível.

### Rollback

1. configurar `NXT_ENABLED=false` no mesmo ambiente;
2. reconstruir/republicar a aplicação conforme o processo autorizado;
3. confirmar remoção da navegação, 404 nas rotas NXT, exclusão do sitemap e bloqueio em robots;
4. não apagar `localStorage`: favoritos/recentes inofensivos podem sobreviver para eventual reativação;
5. registrar causa e evidências sem dados de usuário/ferramenta.

## QA e evidências

| Gate                              | Resultado                                                               |
| --------------------------------- | ----------------------------------------------------------------------- |
| NXT completa                      | PASS — 214/214 em 17 arquivos                                           |
| cinco ferramentas                 | PASS — 166/166 em 10 arquivos                                           |
| Workspace/NXT-04                  | PASS — 11/11                                                            |
| NXT-PUB-01 específico             | PASS — 6/6                                                              |
| regressão consolidada + Workspace | PASS — 177/177 em 11 arquivos                                           |
| regressão final afetada           | PASS — 183/183 em 12 arquivos                                           |
| lint                              | PASS — zero warnings                                                    |
| typecheck                         | PASS                                                                    |
| scanner de segredos               | PASS — 675 arquivos, zero segredo hardcoded                             |
| build `NXT_ENABLED=false`         | PASS — Next 16.3.3, 144 páginas                                         |
| build `NXT_ENABLED=true`          | PASS — Next 16.3.3, 144 páginas                                         |
| suíte global                      | baseline conhecido: 627 passaram, 34 pulados, uma falha externa         |
| audit produção antes              | 17: 1 crítica, 11 altas, 5 moderadas                                    |
| audit produção depois             | 14: 0 crítica, 8 altas, 6 moderadas                                     |
| desktop Chrome                    | PASS — sete rotas, 1440×900, sem overflow global                        |
| mobile Chrome                     | PASS — sete rotas, 390×844, sem overflow global                         |
| console                           | sem erro/warning nas jornadas NXT inspecionadas                         |
| TOP-04 export real                | PASS — download, bytes, BOM, conteúdo e reimportação                    |
| seleção real TOP-04/CAD-01        | PASS no navegador local; bloqueada pela permissão da extensão no Chrome |
| drag-and-drop real                | PASS humano — Chrome e Edge                                             |
| zoom nativo exato 200%            | PASS humano — Chrome e Edge                                             |

Homologação humana: Chrome e Microsoft Edge reais, versões exatas não coletadas. Nenhuma versão foi inferida ou declarada.

## Achados por prioridade

### P0

- nenhum aberto;
- corrigido: Next.js 16.2.10 vulnerável → 16.3.3.

### P1

- nenhum aberto;
- P1-A drag-and-drop real: fechado por homologação humana em Chrome e Edge;
- P1-B zoom nativo 200%/cross-browser: fechado por homologação humana;
- foco do `main` após o skip link: fechado no build final;
- P1-C exportação TOP-04: fechado.

### P2

- instrumentação agregada/privacy-safe após contrato durável de consentimento e retenção;
- acompanhar advisories residuais do grafo Prisma e moderado do Next.js;
- auditoria colorimétrica automatizada dedicada;
- registrar versão exata de Chrome e Edge em uma matriz formal de browsers.

### Expansão funcional

- NXT-05 e integração com NexactCAD;
- ampliar subset DXF;
- novos formatos/ferramentas;
- sincronização ou Workspace com conta.

Nenhum item de expansão foi tratado como bloqueador deste gate.

## Falha externa preservada

`tests/integration/beyond-discovery-account.test.ts`, caso `legacyTestEntitlement`, continua falhando com `true` esperado e `false` recebido. O resultado global foi 627 testes aprovados, 34 pulados e uma falha. Beyond Discovery não foi alterado.

O Prettier global mantém o baseline externo já documentado de 321 arquivos preexistentes fora do escopo NXT. O gate de formatação deste marco deve abranger apenas os arquivos NXT-PUB-01 alterados.

## Arquivos do marco

Criados:

- `docs/NXT-PUB-01-READINESS.md`;
- `tests/tools/nxt-publication-readiness.test.ts`.

Alterados:

- `src/app/layout.tsx` — destino do skip link focável;
- `package.json` e `package-lock.json` — Next.js/eslint-config-next 16.3.3.
- `src/modules/tools/tools/top-04/Top04Tool.tsx` — orientação clara no fluxo ambíguo;
- `tests/tools/top-04-integration.test.ts` — contrato da orientação conservadora.

Criado no fechamento do gate:

- `docs/NXT-V1-RELEASE-CHECKLIST.md`.

## Gate final

Decisão: **`NXT_READY_FOR_PUBLICATION`**.

Não há P0/P1 aberto nem regressão NXT conhecida. A identidade documental **NEXACT Tools v1.0.0-rc.1** está preparada e a checklist de release foi criada. Publicação, ativação da flag, tag e release continuam dependendo de autorização explícita e execução controlada do checklist. NXT-05 permanece fora de escopo.
