# BD-WEB-01 — Expedition Archive Visual Experience & BD-101 Shell

## A. Baseline

Projeto: NEXACT Website, em `C:/Users/giova/OneDrive/Documentos/NEXACT Website`.
Branch inicial: `codex/bd-web-00`. HEAD inicial e final: `04a01d269759aa299a10c05f04fc87a535e0af2a`.
Branch de trabalho: `codex/bd-web-01`, criada sobre o checkout existente, sem reset, staging ou commit.

Status inicial:

```text
 M src/app/layout.tsx
?? docs/BD-WEB-00.md
?? docs/bd-web-00/
?? public/beyonddiscovery-mark.svg
?? scripts/bd-web-browser-check.mjs
?? src/app/beyonddiscovery/
?? src/components/layout/SiteChrome.tsx
?? src/features/
?? tests/integration/beyond-discovery.test.ts
```

A fundação BD-WEB-00 estava presente e ainda não commitada. Antes de editar, os arquivos preexistentes foram copiados com SHA-256 para `C:/Users/giova/AppData/Local/Temp/bd-web-01-baseline-20260906`. O manifesto foi também copiado para [baseline.json](bd-web-01/baseline.json). Preservação comparada ao fim em [preservation.json](bd-web-01/preservation.json).

## B. Implementação

- Landing e Archive evoluídos com imagem conceitual local, apresentação editorial, biblioteca e metadados da única expedição.
- `ExpeditionProgress.tsx`: representação orientada pelo registro de cinco etapas, com estados textuais LOCKED, AVAILABLE e COMPLETE.
- `FieldArchive.tsx`: categorias, registros mascarados enquanto bloqueados, mídia com áudio nativo e descrição textual.
- `Experience.tsx`: status, navegação por áreas, orientação física em cinco passos, indicadores de pistas e composição dos novos componentes. Validação, pistas sequenciais, confirmação da Hint 3, escolhas, persistência e reset mantidos.
- `model.ts` e `registry.ts`: metadados das etapas e fixture de áudio. Capacidade ajustada para 1–5 explorers conforme este marco.
- `visual.css`: identidade inteiramente sob `.bd-root`, importada apenas no layout Beyond Discovery.
- Novos testes em `tests/integration/beyond-discovery-visual.test.ts`; harness visual em `scripts/bd-web-01-browser-check.mjs`; sintetizador reproduzível em `scripts/bd-web-create-media.mjs`.

`actions.ts` e `progress.ts` permanecem byte a byte iguais ao baseline. Nenhuma dependência foi adicionada.

## C. Rotas

| Rota                                          | Resultado                                          |
| --------------------------------------------- | -------------------------------------------------- |
| /beyonddiscovery                              | Apresentação da marca e entrada do arquivo         |
| /beyonddiscovery/archive                      | Biblioteca com apenas BD-101                       |
| /beyonddiscovery/archive/bd-101               | Shell, status, etapas e áreas da expedição         |
| /beyonddiscovery/archive/bd-101/checkpoint/01 | Entrada direta, formulário, pistas, unlock e mídia |

Os retornos ao Archive são diretos, inclusive na entrada por QR. Rotas inválidas continuam mostrando a recuperação do BD-WEB-00.

## D. Experiência visual

Carvão, pergaminho e bronze; títulos serifados, identificação de arquivo em monoespaçada, divisórias discretas e fotografia conceitual de materiais sobre a mesa. Smartphone usa menu de áreas em seis alvos distribuídos por duas linhas e progressão vertical. Desktop apresenta etapas em linha e conteúdo de campo em colunas.

A imagem foi gerada com a ferramenta nativa de ImageGen, seguindo a skill imagegen, a partir de briefing próprio. É uma imagem genérica, sem documento real, texto legível ou evidência da história.

Asset final: [expedition-table.png](../public/beyond-discovery/expedition-table.png). Original: `C:/Users/giova/.codex/generated_images/01a0787d-8617-75d1-93f9-f42a588b8f54/exec-9e1393de-c225-4882-9278-1d672c956ec5.png`.
O arquivo foi copiado sem alteração; Next/Image entrega a versão otimizada. Prompt e proveniência estão em [image-provenance.json](bd-web-01/image-provenance.json).

Contraste calculado da paleta de texto: 4,90:1 a 13,49:1 nos sete pares documentados em [contrast.json](bd-web-01/contrast.json). A fotografia com gradiente foi revisada visualmente; estes cálculos de cores sólidas não constituem auditoria WCAG integral. Controles principais têm pelo menos 44 px; botões e links do menu usam 48–52 px. Foco visível e redução de movimento preservados.

## E. Physical + Digital

A landing explica documentos, mapas e fotografias como centro da experiência. A nota de campo orienta: analisar materiais, encontrar descoberta, validar, desbloquear e voltar aos documentos. O shell lembra que o digital acompanha a mesa. As etapas ilustrativas não autorizam a abertura de envelopes físicos na demonstração.

## F. Fixtures

**P0 FIXTURE — NOT CANONICAL GAME CONTENT.**

CAMPO-42 permanece exclusivamente na validação server-side e nas pistas liberadas pelo fluxo previsto. A resposta não aparece no HTML/RSC inicial nem nos chunks de cliente inspecionados. Nenhuma solução real ou conteúdo de D05/D06 foi incorporado.

O áudio [test-record-01.wav](../public/beyond-discovery/test-record-01.wav) é PCM mono de três segundos, com dois tons suaves sintetizados, fades e sem voz. O player só é apresentado após a validação da fixture. A descrição textual oferece o equivalente do conteúdo sonoro.

Mascarar títulos bloqueados é uma regra de apresentação, não autorização de acesso. Os metadados e arquivos públicos são fixtures; conteúdo canônico protegido exigirá entrega autorizada pelo servidor em outro marco. Envelope II fica AVAILABLE apenas como demonstração após o checkpoint 01; etapas posteriores continuam LOCKED. Não foram criados checkpoints 02–05 nem conteúdos de envelopes.

## G. Browser Validation

Edge headless, usando Playwright já disponível no runtime local. A CLI agent-browser não estava instalada; o fallback não instalou dependências.

| Viewport   | Resultado |
| ---------- | --------- |
| 390 × 844  | PASS      |
| 768 × 1024 | PASS      |
| 1440 × 900 | PASS      |

Nos três: quatro rotas válidas, navegação Landing → Archive → BD-101 → Hints pelo menu, entrada direta de checkpoint, resposta incorreta sem revelação, Hint 1/2/3 com confirmação, reload, validação correta, desbloqueio, reprodução efetiva do áudio de três segundos, descrição textual, escolha de demonstração, persistência, cancelamento do reset, reset e novo reload. Conferidos estados de etapas antes/depois, player ausente enquanto bloqueado, alvos de toque, nomes acessíveis, foco de teclado, ausência de overflow, zero erros de console nas rotas válidas e zero solicitações a terceiros.

Também passaram recuperação offline, armazenamento indisponível, três rotas inválidas e preservação da home NEXACT. Respostas 404 e erros deliberados de rede pertencem aos cenários negativos.

[Resultados do navegador](bd-web-01/evidence/browser-results.json). Foram geradas 21 capturas: quatro rotas e estados hints/media/unlocked por viewport. Capturas representativas inspecionadas visualmente:

- [Landing mobile](bd-web-01/evidence/mobile-0.png)
- [Archive mobile](bd-web-01/evidence/mobile-1.png)
- [Shell mobile](bd-web-01/evidence/mobile-2.png)
- [Checkpoint mobile](bd-web-01/evidence/mobile-3.png)
- [Landing tablet](bd-web-01/evidence/tablet-0.png)
- [Landing desktop](bd-web-01/evidence/desktop-0.png)
- [Mídia desbloqueada desktop](bd-web-01/evidence/desktop-media.png)

## H. Gates

| Gate                             | Resultado final                                                   |
| -------------------------------- | ----------------------------------------------------------------- |
| npm run test                     | PASS — 100 testes / 13 arquivos                                   |
| npm run test:integration         | PASS — 100 testes / 13 arquivos                                   |
| npm run lint                     | PASS; arquivo de teste revisto novamente após correção de tipagem |
| npm run typecheck                | PASS                                                              |
| npm run build                    | PASS — build de produção, 143 páginas geradas                     |
| Formatação dos arquivos do marco | PASS                                                              |
| npm run format:check             | FAIL PREEXISTENTE — 29 arquivos                                   |
| git diff --check                 | PASS                                                              |

Os 87 testes anteriores foram preservados integralmente; foram acrescentados 13 testes. O primeiro typecheck detectou a tipagem restritiva do helper de renderização dos novos testes; a correção foi validada por typecheck e nova execução dos 100 testes.

O format check encontra os mesmos 28 arquivos documentados no BD-WEB-00 **mais** `docs/bd-web-00/evidence/browser-results.json`, que já existia no baseline atual e permaneceu com o mesmo hash. Nenhum desses arquivos foi corrigido neste marco. Lista em [gates.json](bd-web-01/gates.json).

O build foi executado com `NEXACT_SKIP_DB_MIGRATIONS=1`, URLs fictícias locais para configuração e telemetria Next desativada. Nenhuma migração foi executada. Dependências e vulnerabilidades preexistentes ficaram fora do escopo; nenhuma alegação de correção de segurança é feita.

## I. Preservação

A comparação de hashes mostra somente oito arquivos preexistentes alterados, todos dentro das telas/modelos BD previstos. Layout raiz, SiteChrome, ícone, lógica server-side, persistência, testes antigos e evidências BD-WEB-00 permanecem iguais ao baseline. Git não registra novas alterações em páginas NEXACT rastreadas; a alteração do layout raiz é a mesma já existente no BD-WEB-00.

Home NEXACT testada no browser, mantendo título e link de download. Produtos, downloads e outras rotas permanecem sem edições; os testes existentes passaram.

Nenhum arquivo foi escrito no workspace Beyond Discovery durante este marco. A fundação operacional BD-OPS conferida continua com os hashes do delivery-audit. D05/D06 canônicos conferidos:

- D05: `AD68C8F6CBCAE4A8F87CC02D95FFF6CC5F4D84E59E3A19D54799419301DB28FD`
- D06: `4B2ADA3A2601E27B3398ACC86D0E5546A2EB6D22515D4D9B5018A5652EFDEAF9`

Sem deploy público, domínio, login, e-commerce, tag ou release.

## J. Preview

**PREVIEW: [http://127.0.0.1:3107/beyonddiscovery](http://127.0.0.1:3107/beyonddiscovery)**

Servidor de produção iniciado com `next start --hostname 127.0.0.1 --port 3107`, mantido em execução. A versão compilada é a mesma validada no navegador; após o build, somente o helper de testes e documentação/evidências foram ajustados, sem mudança do código da aplicação.

Landing aberta no navegador integrado do Codex, título e conteúdo confirmados, aba marcada como entrega para permanecer aberta. Preview local, sem publicação externa.

## K. Pendências

O único gate pendente é a formatação preexistente global (28 arquivos anteriores + JSON antigo de evidências). A experiência navegável solicitada está implementada e validada. Conteúdo canônico, proteção futura de mídia e implementação real das etapas posteriores não fazem parte deste marco.

## L. Decisão

**BD-WEB-01 PARTIAL — experiência visual e preview prontos; gate global de formatação permanece reprovado por dívida preexistente.**
