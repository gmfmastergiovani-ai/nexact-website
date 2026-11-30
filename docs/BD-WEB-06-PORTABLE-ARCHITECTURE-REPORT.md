# BD-WEB-06 — Portabilidade e independência de domínio

**BD-WEB-06 PASS — PORTABLE ARCHITECTURE & DOMAIN INDEPENDENCE FOUNDATION**

Validado em 10/09/2026. Escopo recebido implementado e testado localmente; não houve publicação ou migração pública.

## Implementação

O domínio está em `src/features/beyond-discovery`. As páginas em `src/app/beyonddiscovery` são adaptadores; a aplicação portátil usa as mesmas páginas, componentes, ações, regras, repositório e recibos. `route-map.ts` define rotas relativas. `ProductLayout` fornece identidade, navegação, main, skip link e CSS próprios. O host continua responsável por html/body e seu conteúdo fora do mount BD. O harness raiz não importa SiteChrome, globals.css, Tailwind nem módulos comerciais NEXACT.

A infraestrutura Next/React e Prisma/PostgreSQL permanece compartilhável. Não foram criados segundo motor, banco, schema, conta, licença, autenticação, email, domínio, publicação ou alteração de documentos físicos.

## Configuração de build

`deployment-config.ts` valida e normaliza; `deployment.ts` é a única interface de URLs usada pelo produto. O adaptador Next embute uma lista explícita `NEXT_PUBLIC_BD_*`, idêntica no servidor e cliente. Alterar estas variáveis exige novo build; não basta reiniciar um build antigo.

| Variável de entrada    | Padrão / regra                                                     |
| ---------------------- | ------------------------------------------------------------------ |
| BD_DEPLOYMENT_MODE     | host; standalone exige caminhos raiz                               |
| BD_PUBLIC_ORIGIN       | Opcional no domínio; adaptador atual fornece https://nexact.com.br |
| BD_BASE_PATH           | /beyonddiscovery em host; / em standalone                          |
| BD_ASSET_BASE          | /beyond-discovery; caminho local ou URL HTTP(S) validada           |
| BD_COOKIE_PATH         | Mesmo basePath; pode ser ancestral que cubra o produto             |
| BD_CANONICAL_HOST      | Opcional; se informado deve coincidir com o host do origin         |
| BD_SUPPORT_EMAIL       | Opcional; endereço simples validado, sem envio                     |
| BD_TRANSACTIONAL_FROM  | Opcional; endereço simples validado, sem envio                     |
| BD_REPLY_TO            | Opcional; endereço simples validado, sem envio                     |
| BD_ALLOW_LOCAL_HTTP    | Somente 1 permite HTTP de loopback em build production de harness  |
| BD_DATABASE_URL        | Conexão privada opcional; fallback DATABASE_URL existente          |
| BD_PROGRESS_SECRET     | Segredo privado existente e estável; nunca embutido no cliente     |
| BD_PROGRESS_REPOSITORY | postgres em produção; política anterior preservada                 |

BrandName e productFamily continuam Beyond Discovery; a narrativa não virou white-label. MetadataBase, OG URL e ícone vêm da configuração. Não foi publicada canonical de domínio futuro nem criado manifest/PWA. Emails são preparação de configuração, não serviço de envio. Não colocar credenciais nas variáveis públicas. Origins com credenciais, path, query, fragmento, protocolo impróprio ou HTTP público em produção falham no build. Paths inválidos e cookies incompatíveis falham fechados. Ausência de backend mantém landing legível e progresso indisponível de forma segura.

`bdHref` recebe segmentos relativos ao produto; remove barras redundantes entre segmentos, codifica segmentos e rejeita prefixo duplicado/traversal. `bdAbsoluteUrl` exige origin. `bdAssetUrl` serve assets próprios; imagens editoriais públicas com CDN configurado usam URL direta, mantendo otimização Next para assets locais. Mídia protegida continua passando por autenticação e projeção server-side, nunca convertida em link público por assetBase. O arquivo físico permitido fica no namespace public/beyond-discovery.

O adaptador NEXACT atual recusa modo/base incompatíveis com sua árvore física. Para outro mount, gerar os adaptadores correspondentes pelo harness; nenhuma reescrita de landing NEXACT é usada para simular standalone.

## Auditoria de acoplamento

| Classe               | Ocorrência                                                                             | Tratamento                                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| A — dependência real | Páginas em src/app; cookie path; SiteChrome; CSS herdado; metadata global              | Páginas extraídas, cookie/helper centralizados, shell/CSS/metadata BD próprios; integração fica no adaptador host |
| B — configuração     | nexact.com.br em next.config.ts; default /beyonddiscovery; paths assets, mail e origem | Default explícito do host; única exceção literal do scanner no parser. Valores substituíveis por build            |
| C — texto legítimo   | Relatórios históricos e explicação de hospedagem/migração                              | Preservados; não são importados pelo runtime                                                                      |
| D — fixture          | localhost/portas e rotas em testes e scripts BD00–06                                   | Preservados; não entram no bundle do produto                                                                      |
| E — legado           | src/features/beyond-discovery/legacy e antigos relatórios                              | Excluídos explicitamente do scanner; importar legacy pelo runtime é erro                                          |

`bd-web-06-portability-check.mjs` percorre TS/TSX/CSS e examina imports/exports/dynamic imports com AST TypeScript. Permite somente módulos internos BD e pacotes técnicos explícitos; rejeita escape para host, importação de legacy, prefixo literal fora do único default, identidade/URL NEXACT, URL local literal e domínio de cookie. Teste negativo injeta dependência host e URL proibida e exige FAIL. Os adaptadores host ficam fora da fronteira do domínio por definição; isso não libera o domínio para importá-los. O ícone original foi mantido como alias histórico e uma cópia pequena passou ao namespace BD. O PNG não foi duplicado no produto.

## Dados, recibos e futura migração

As quatro tabelas BD são BdExpeditionSession, BdProgressEpoch, BdProgressReceipt e BdIdempotencyRecord. Não dependem de usuário, compra ou licença NEXACT. `accountId` permanece String? genérico e sem relação com a conta do host. Para futura migração: exportar em snapshot consistente somente essas tabelas; importar sessões antes de epochs, depois receipts e idempotência; preservar IDs, timestamps, eventJson exato, assinatura, sequência, epoch, revisão e hashes. Manter o segredo HMAC em transporte seguro fora do dump público. Auditar integridade antes e depois. Não reserializar eventJson nem reemitir recibos. A infraestrutura Prisma compartilhada não implica dependência semântica das outras tabelas.

Recibos permanecem versão 1 e não incluem hostname, origin, basePath, cookie path ou marca host. O cache local não é fonte de autoridade. A conexão BD_DATABASE_URL permite futura separação explícita; essa opção não executa migração e nenhum banco foi criado nesta etapa.

Cookies continuam host-only, HttpOnly, SameSite=Lax, Secure em produção e path configurável. Cookies e localStorage NÃO migram automaticamente entre domínios. Portas diferentes de loopback também não representam domínios de cookie distintos. A futura mudança pública precisa de reautenticação/reassociação controlada, com titularidade e autorização verificadas; não copiar cookie como mecanismo de migração. Não foi implementado esse fluxo agora.

## Conta, ativação e licença futuras

Uma conta BD será identidade própria, distinta da conta NEXACT. A vinculação futura deve ser explícita; não inferir identidade por email do host. O código físico de ativação dará direito a um único resgate, criando licença vinculada à conta BD. Código não é senha pessoal nem credencial permanente. Nenhum resgate ou licença é implementado nesta fundação.

Direito à expedição deve ser por prazo indeterminado enquanto o serviço/arquivo correspondente for mantido, sem expiração arbitrária de 6/12/24 meses. Expiração técnica de sessão e retenção de sessões anônimas não expiram uma licença. Antes de implementar contas/licenças, separar a retenção do progresso pertencente à conta da limpeza de sessões anônimas existente; a política atual não deve apagar futuros direitos licenciados. Nenhum prazo comercial ou nova narrativa foi introduzido.

## Reprodução dos harnesses

Usar a dependência instalada do projeto, sem nova instalação. Executar `node scripts/bd-web-06-prepare-harness.mjs <TEMP>/bd-web06-host host` e equivalente bd-web06-standalone standalone. O preparador copia somente 44 arquivos do domínio (sem legacy), gera adaptadores pequenos e registra SHA-256; node_modules e assets são junctions para dependências/arquivos existentes, sem copiar a aplicação NEXACT.

Em cada diretório temporário, `node node_modules/next/dist/bin/next build --webpack`. A opção webpack é do harness portátil com junction de dependências. O build real NEXACT continua seu comando normal. Harness host usa 3114 e /beyonddiscovery; standalone usa 3115 e /. Configuração de origin corresponde a cada porta.

Com DATABASE_URL apontando exclusivamente ao banco local existente bd_web04_test, segredo estável e BD_PLAYWRIGHT_MODULE configurado, executar no projeto `node scripts/bd-web-06-harness-check.mjs host` e `... standalone`. O script recusa banco preview, verifica shell, metadata, cookie, recibos e restart real; reutiliza todas as verificações BD05 nos três viewports, adaptando somente mount, saída de evidência e homepage própria do harness. Fixtures temporárias são removidas. O teste separado do host real preserva a asserção da homepage NEXACT.

## Evidências e decisão

Todos os gates executados passaram:

| Gate                                            | Resultado / evidência                                                                                                                         |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| lint / typecheck                                | PASS — evidence/lint.log e typecheck.log                                                                                                      |
| npm run test                                    | 301/301, 18 arquivos; inclui os 277 anteriores + 24 novos                                                                                     |
| npm run test:integration                        | 301/301, PostgreSQL real habilitado; maxWorkers=2                                                                                             |
| npm run build                                   | PASS — Next 16.2.10/Turbopack, 143 páginas estáticas; evidence/build.log                                                                      |
| Dois builds portáteis                           | PASS — host 3114 e standalone 3115; rotas reais registradas em source-isolation.json                                                          |
| Scanner de portabilidade                        | PASS — 44 arquivos; teste negativo falha como esperado                                                                                        |
| Fluxo completo em cada build portátil           | PASS — CP01/02/03, pistas, marcos, 11 registros, mídia, deep links, refresh, conclusão, reset; 3 viewports e 63 capturas por modo             |
| Restart portátil                                | PASS — PID mudou em ambos; recibos byte a byte preservados; cookie path específico; formato v1 sem domínio                                    |
| Build real NEXACT, fluxo completo em banco test | PASS — 3 viewports e 63 capturas; homepage NEXACT preservada                                                                                  |
| Preview 3108                                    | PASS — 390×844, 768×1024, 1440×900; navegação, mídia e refresh; sem reset/limpeza no banco preview                                            |
| Hardening                                       | 8/8 — abas, cache forjado, duplicidade, resposta perdida, reload, reset/replay                                                                |
| Segurança                                       | 5/5 — segredo/repositório ausentes, backend inacessível, memória recusada em produção; landing disponível; 23 chunks sem marcadores sensíveis |
| Recovery / backup                               | 12/12 — 9 processos iniciados, restauração no bd_web04_restore existente, concorrência A/B e rate limit após restart                          |
| Migrations                                      | 11/11; checksums iguais; 4 constraints e índices exigidos presentes; nenhuma migration nova                                                   |
| Health / integridade                            | PASS — teste e preview; cadeia sem inconsistências; health executa probe transacional com rollback                                            |
| Preservação                                     | 359 arquivos no snapshot; nenhum ausente; 23 modificações esperadas. 304 arquivos protegidos de engine/schema/evidências idênticos            |
| Formatação / diff                               | Prettier restrito à lista format-scope.json; git diff --check PASS                                                                            |

As evidências ficam em docs/bd-web-06/evidence: host/, standalone/, production-host/ e preview/. source-isolation.json compara os hashes dos 44 arquivos do produto nos dois harnesses contra os arquivos atuais. Não é uma segunda implementação do motor. O banco bd_web04_preview foi preservado; somente sessões novas de navegação foram criadas pelo preview. Limpeza de fixture ocorreu exclusivamente no bd_web04_restore, guardado por hostname, porta e nome; backup privado ficou em TEMP, sem credenciais nos relatórios.

A inspeção visual confirmou a identidade de arquivo de campo, leitura, controles e viewer nos modos sem CSS NEXACT. As execuções completas registraram zero overflow, zero erro de console, zero request externo e zero pedido de mídia bloqueada. Nenhum áudio/vídeo fictício foi promovido a conteúdo real.

Dois testes anteriores que liam arquivos-fonte foram ajustados ao novo local das páginas/handler, preservando suas asserções. Nenhum teste foi removido. Durante a criação dos novos testes, foram corrigidas a tipagem de metadata, a comparação de URL raiz normalizada pelo Next e a seleção de link oculto pelo breakpoint móvel da homepage; os resultados finais acima vêm das execuções aprovadas.

**Limites de entrega:** o host real permanece em /beyonddiscovery, com preview ativo em http://127.0.0.1:3108/beyonddiscovery/archive/bd-101. Os processos temporários dos harnesses foram encerrados após os testes. A independência foi comprovada localmente; ativar um domínio futuro requer build/configuração, DNS/TLS e fluxo de reassociação próprios, ainda não executados. Não foram alterados D01–D40, CAMPO-42, narrativa, schema de recibos ou regras de progressão; não foram criados D41, conta, licença, email enviado, release ou tag.

Snapshot anterior: C:/Users/giova/AppData/Local/Temp/bd-web-06-baseline-20260910-155212/baseline.json. Branch codex/bd-web-06-portable-architecture. HEAD inicial 04a01d269759aa299a10c05f04fc87a535e0af2a. Mudanças anteriores não foram descartadas. O anexo recebido termina em “37. BROWSER — HOST MODE / Confirmar:”; nenhum requisito posterior ausente foi presumido.
