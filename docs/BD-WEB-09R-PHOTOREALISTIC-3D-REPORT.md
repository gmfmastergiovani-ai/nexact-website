# BD-WEB-09R — RESULTADO

Data: 11/09/2026. **Status: FAIL — VISUAL_DIFFERENCE_GATE.**

A implementação e os gates funcionais foram concluídos, mas o resultado ainda parece uma maquete em corte com painéis fotográficos aplicados. Há melhoria perceptível de materiais, sombras, bordas e sarcófago; ela não satisfaz o critério obrigatório de ambiente arqueológico reconstruído das seções 45, 57 e 72. Não declarar PHOTO-REFERENCED SITE 17 3D READY. Revisão humana: **SITE17_PHOTOREALISTIC_VISUAL_REVIEW = NOT_TESTED**.

## Baseline e preservação

O estado real encontrado estava em **main**, com HEAD **04a01d269759aa299a10c05f04fc87a535e0af2a**; a branch histórica citada no pedido não foi presumida atual. Os três relatórios BD-WEB-09 foram lidos e 2.369 arquivos locais não ignorados foram copiados e registrados por hash antes das alterações. Branch de trabalho: **codex/bd-web-09r-site17-photorealistic**. HEAD final igual ao inicial; **zero commits, tags ou publicação** neste marco.

Snapshot privado, status e worktrees: [baseline-location.json](bd-web-09r/evidence/baseline-location.json). Inventário final: [source-and-baseline.json](bd-web-09r/evidence/source-and-baseline.json). Foram preservados 2360 arquivos da baseline; 9 arquivos foram alterados dentro do escopo previsto, sem alteração inesperada. Esses números comparam o conteúdo final com a cópia inicial, incluindo mudanças locais que já existiam: não representam um diff limpo contra HEAD. Testes antigos e autoridades de conta, licença, progresso, narrativa e geometria permaneceram byte a byte iguais à cópia inicial.

Ambiente: Windows, Node 24.18.0, npm 11.16.0, Next 16.2.10, Three.js 0.186.0, Prisma 7.8.0, PostgreSQL 18.4; 14 migrations. Espaço livre inicial: 32.105.824.256 bytes. Detalhes em [environment.json](bd-web-09r/evidence/environment.json). Os caches de build anteriores com conflitos do OneDrive foram preservados e os três builds foram refeitos a partir de caches limpos.

## Sources e análise fotográfica

Os arquivos canônicos reais foram reabertos e inspecionados. D05/D06 prevalecem para geometria; D07/D08/D09 orientam aparência; D10/D13 são complementares. Nenhum original D01–D40 foi editado, nenhuma resposta canônica foi alterada e nenhum D41 foi criado. Os sete arquivos utilizados tiveram hashes novamente conferidos.

| Fonte  | Arquivo canônico                                                    | Resultado                        |
| ------ | ------------------------------------------------------------------- | -------------------------------- |
| D05 R5 | BD-101-D05_Planta-Campo-Site-17_A4-Paisagem_R5.pdf                  | Inspecionado; SHA-256 preservado |
| D06 R4 | BD-101-D06_Notas-Levantamento-Bell_A4-Retrato.pdf                   | Inspecionado; SHA-256 preservado |
| D07    | BD-101-D07_Fotografia-H17-03_Entrada_10x15cm.png                    | Inspecionado; SHA-256 preservado |
| D08    | BD-101-D08_Fotografia-H17-06_Antecamara_10x15cm.png                 | Inspecionado; SHA-256 preservado |
| D09    | BD-101-D09_Fotografia-H17-09_Camara-Funeraria-Sarcofago_10x15cm.png | Inspecionado; SHA-256 preservado |
| D10    | BD-101-D10_Inventario-Artefatos-Site-17_A4-Retrato.pdf              | Inspecionado; SHA-256 preservado |
| D13    | BD-101-D13_Desenho-Parede-Oeste_Margaret-Ellison_A4-Paisagem.pdf    | Inspecionado; SHA-256 preservado |

Caminhos absolutos e hashes: [source-files.json](bd-web-09r/evidence/source-files.json). Análise anterior à implementação: [PHOTO-REFERENCE-ANALYSIS.md](bd-web-09r/PHOTO-REFERENCE-ANALYSIS.md). Direção material e budgets prévios: [MATERIALS-STYLE-GUIDE.md](bd-web-09r/MATERIALS-STYLE-GUIDE.md). [Source Matrix](bd-web-09/SITE17-3D-SOURCE-MATRIX.md) atualizada com PHOTO REFERENCE, PHOTO REGION e VISUAL CLASSIFICATION, preservando o histórico.

D07/D08 mostram cobertura e sequência de aberturas alinhadas; suas legendas oeste–leste também divergem da orientação dominante de D05. A baseline possui corte aberto e conexão deslocada. As fotos não são levantamento calibrado: não foi inferida escala/profundidade métrica, deslocada parede ou criada passagem para forçar coincidência. As posições e proporções dos objetos fotográficos são aproximações registradas. D10 descreve achados, não prova sua posição original. A parede oeste permanece neutra para evitar atribuição fotográfica incerta e reprodução da sequência de D13.

## Materiais, texturas, inscrições e iluminação

Foram criadas **12 definições de materiais MeshStandardMaterial**, não metálicos, com baseColor, roughness e detalhe normal neutro. As bordas arredondadas ficam dentro dos volumes existentes; juntas e detritos usam instancing. O pipeline PBR segue a [documentação oficial de MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html). Mapas de cor usam sRGB, mapas de dados permanecem lineares e a saída usa ACES/sRGB. Não foram adicionados SSAO pesado, parallax ou efeitos cinematográficos.

São **7 recortes fotográficos únicos**, com 3 variantes cada (**21 WebP**), mais 3 mapas neutros compartilhados de 256 px: **10 texturas carregadas por perfil**. Fotos de até 512/1024/1536 px; total dos 21 arquivos: 1.627.276 bytes. Download por abertura: 173.302 / 562.106 / 891.868 bytes. KTX2/Basis: **FUTURE OPTIMIZATION**, especialmente para memória de GPU em VR; o download atual fica abaixo de 1 MiB e não justificou introduzir transcodificação neste marco. Nenhuma textura 4K.

Painéis localizados fazem o papel de decals. Cada recorte possui documento, quadrilátero de origem, hash, uso, transformações e classificação em [texture-manifest.json](bd-web-09r/evidence/texture-manifest.json). Houve retificação de perspectiva, reamostragem e compressão; nenhum hieróglifo foi sintetizado, completado, traduzido, espelhado ou distribuído proceduralmente. A classificação é PHOTO-REFERENCED INTERPRETATION, não fac-símile epigráfico. Réguas, bordas e legendas foram excluídas. A iluminação já embutida nas fotos não foi separada em albedo calibrado; os relevos permanecem principalmente fotográficos, sem profundidade de talha reconstruída. Esses limites contribuem para o FAIL visual.

O sarcófago mantém seu envelope de cinco volumes, aberto e vazio; paredes contínuas e bordas gastas substituem a leitura de blocos empilhados, com o motivo frontal original de D09. Sem tampa inventada, restos humanos ou tesouro. Foram acrescentados quatro vasos, seis blocos e 48 pequenos fragmentos, sustentados pelos grupos visíveis nas fotos e classificados SUPPORTED_INFERENCE. Não são inventário preciso nem coordenadas documentadas: [object-manifest.json](bd-web-09r/evidence/object-manifest.json).

Iluminação estática: preenchimento ambiente, direção principal pelas passagens e contraste moderado. LOW desliga sombras; STANDARD/HIGH usam uma shadow map de 1024/2048 px. O recorte aberto ainda limita a atmosfera interna. Renderização ocorre sob demanda; troca de qualidade/fechamento cancela carregamentos e libera recursos, inclusive bitmaps tardios. Falha de texturas conserva o renderer neutro e o Archive acessível.

## Geometry Regression e Photo Match

**Geometry Regression: PASS.** O módulo estrutural permanece byte a byte igual. Comparação automática confirma 28 volumes, cinco hotspots iniciais, sceneId, origem, eixos, escala de 1 unidade = 1 metro, dimensões, posições, vistas, camera bounds e unlock inalterados. Detalhes de superfície não reconstroem a planta: [geometry-regression.json](bd-web-09r/evidence/geometry-regression.json).

| Foto | Enquadramento | Geometria                                      | Materiais / luz / objetos / inscrições |
| ---- | ------------- | ---------------------------------------------- | -------------------------------------- |
| D07  | PARTIAL       | NOT_REPRODUCIBLE com o corte/layout preservado | PARTIAL                                |
| D08  | PARTIAL       | NOT_REPRODUCIBLE com o corte/layout preservado | PARTIAL                                |
| D09  | PARTIAL       | PARTIAL                                        | PARTIAL                                |

O [PHOTO-MATCH-REPORT.md](bd-web-09r/PHOTO-MATCH-REPORT.md) detalha as divergências. O script privado gera referências e renders novos/anteriores em enquadramentos equivalentes. Sua câmera aproximada existe apenas no processo efêmero de teste em loopback, autorizado pela conta de teste existente. Nenhuma rota de photo-match ou flag pública foi adicionada ao produto.

**Before/after técnico: FAIL.** As fotos de referência e os pares foram visualmente inspecionados. As novas superfícies e o motivo frontal são reconhecíveis, mas a cobertura ausente, a altura editorial do corte, o aspecto plano dos relevos e a transição visível dos painéis mantêm a leitura de maquete. [Antes](bd-web-09r/evidence/before/general.png), [depois](bd-web-09r/evidence/preview/1440-general.png), [sarcófago](bd-web-09r/evidence/preview/1440-sarcophagus.png). Melhorias funcionais ou carregamento bem-sucedido não aprovam esse critério.

## Performance medida

| Perfil   | Triângulos submetidos | Draw calls | Download das fotos | Memória estimada de texturas/sombras |
| -------- | --------------------: | ---------: | -----------------: | -----------------------------------: |
| LOW      |                33.006 |         24 |          169,2 KiB |                              8,8 MiB |
| STANDARD |                65.782 |         40 |          548,9 KiB |                             40,2 MiB |
| HIGH     |                65.782 |         40 |          871,0 KiB |                            103,2 MiB |

STANDARD/HIGH incluem submissão adicional para sombras, não duplicação da geometria estrutural. Todos ficam dentro dos budgets prévios. A baseline era 2.904 triângulos / 7 calls: o custo aumentou substancialmente e está explicitado. Runtime gzip: **141.534 bytes (138,2 KiB)** contra 138.431 bytes (135,2 KiB). Scene JSON: **14.972 bytes** contra 6.219; medição pela serialização da projeção compatível com a baseline acrescida da aparência. [performance.json](bd-web-09r/evidence/performance.json), [scene-payload.json](bd-web-09r/evidence/scene-payload.json).

Em Edge headless com SwiftShader no Windows, primeiro render: **550 ms mobile, 443 ms tablet, 433 ms desktop**. No mobile, LOW ficou detalhado em 904 ms desde a inicialização; trocas STANDARD/HIGH levaram 1.096/357 ms. No desktop, as trocas LOW/STANDARD/HIGH levaram 335/357/470 ms. A cadência observada de RAF durante interação ficou aproximadamente em 119–123 FPS; é uma aproximação local em viewports emulados, não medição homologada de throughput ou GPU física. HIGH foi exercitado também no mobile, mas LOW é o padrão e HIGH não é requisito de uso móvel. [Resultados por viewport/perfil](bd-web-09r/evidence/preview/results.json).

LOD não foi introduzido: não houve benefício mensurado que justificasse transições em uma cena dentro do orçamento. Os controles manuais Baixa/Padrão/Alta mantêm espaços, hotspots e narrativa; a seleção inicial usa largura observável do canvas, sem fingerprinting.

## Fairness, segurança e regressões

| Gate                    | Resultado e evidência                                                                                                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Medição / checkpoints   | PASS: nenhuma ferramenta de medição, coordenada na interface, nova resposta ou checkpoint concedido pelo 3D; qualidade não altera progresso                                       |
| COMPLETE WITHOUT 3D     | PASS: conclusão dos três checkpoints, D39/D40 e finalização sem abrir a cena; orientação e alternativas textuais preservadas                                                      |
| Assets protegidos       | PASS: 21 WebP fora de public; autorização server-side por conta, licença e CP01 em toda variante; private/no-store, Vary: Cookie e nosniff                                        |
| Spoiler audit           | PASS no escopo dos scanners: 28 chunks públicos, zero source maps e nenhum achado; manifestos documentais, coordenadas de recorte e capturas internas não publicados              |
| Account / License       | PASS: 11 cenários; login, licença, revogação, refresh e logout/login; acesso negado antes do unlock e após revogação                                                              |
| Progress                | PASS: CP01–03, D39/D40, completion/reset, receipts/HMAC, epochs/revisions, restart, recuperação e multi-instance                                                                  |
| Hints / Playtest        | PASS: sete fluxos de orientação, dois de playtest; mantidos apenas os eventos 3D_OPENED, 3D_CLOSED e 3D_HOTSPOT_OPENED; nenhuma telemetria de câmera                              |
| Acessibilidade / falhas | PASS: teclado, foco, Escape, fallback WebGL, HTTP 503/retry, falha de texturas com material neutro, progresso intacto                                                             |
| Host / standalone       | PASS: builds e cenas nos dois modos, 99 arquivos de produto idênticos em cada harness; assets incluídos no tracing                                                                |
| Browser                 | PASS funcional em 390×844, 768×1024 e 1440×900: perfis, seis vistas, hotspots, fechar/refresh/reabrir, sem overflow, console error ou request externo inesperado no fluxo nominal |
| Lazy loading            | PASS: nenhum asset 3D pesado antes da abertura; nenhum asset protegido solicitado antes do unlock                                                                                 |

Resultados consolidados de **21 gates**: [regression-run.json](bd-web-09r/evidence/regression-run.json). Restart/recovery cobriu 12 cenários e nove inicializações. Restore foi feito em banco novo isolado bd_web09r_restore_20260911, sem sobrescrever o restore antigo nem o preview. Health, integridade e conta/licença passaram nos bancos locais de teste, restore anterior e preview. Limpeza limitou-se às fixtures identificadas; contas comerciais foram preservadas. Nenhum e-mail foi enviado.

## Quality gates e preview

**npm run lint, npm run typecheck, npm run test, npm run test:integration, npm run build e git diff --check: PASS.** São **393 testes em 22 arquivos**, incluindo 30 novos; os 363 anteriores foram preservados. Build principal, host e standalone: PASS. Timeout de teste local de 15 s, sem alteração nas asserções existentes.

Uma repetição final executada simultaneamente com o browser compartilhou indevidamente o banco isolado: as fixtures concorrentes causaram duas falhas de contagem e um timeout da cena standalone. A suíte foi reexecutada sozinha (393/393), seguida do browser standalone e auditorias, todos PASS. Isso foi interferência da orquestração de testes, não reset do preview. Execuções seguintes devem manter esses testes sequenciais. Os logs finais estão em evidence; tentativas preliminares preservadas não são evidência do resultado final.

Preview local ativo: **http://127.0.0.1:3108/beyonddiscovery/archive/bd-101**. Entrada direta: **http://127.0.0.1:3108/beyonddiscovery/archive/bd-101/record/fa-04**, depois **Abrir reconstrução 3D**. O fluxo foi exercitado com a conta de teste local licenciada já existente, sem enfraquecer autenticação ou ativação. Login, licença, unlock, qualidade, hotspots, refresh e retorno ao Archive foram verificados por browser automatizado e inspeção das capturas; isso não substitui avaliação humana. Senhas não integram o relatório.

## Capturas e human gate

| Captura | Arquivo                                                                            |
| ------- | ---------------------------------------------------------------------------------- |
| A       | [preview/1440-general.png](bd-web-09r/evidence/preview/1440-general.png)           |
| B       | [preview/1440-entrance.png](bd-web-09r/evidence/preview/1440-entrance.png)         |
| C       | [preview/1440-antechamber.png](bd-web-09r/evidence/preview/1440-antechamber.png)   |
| D       | [preview/1440-burial.png](bd-web-09r/evidence/preview/1440-burial.png)             |
| E       | [preview/1440-sarcophagus.png](bd-web-09r/evidence/preview/1440-sarcophagus.png)   |
| F       | [preview/1440-west-wall.png](bd-web-09r/evidence/preview/1440-west-wall.png)       |
| G       | [photo-match/D07_3D_MATCH.png](bd-web-09r/evidence/photo-match/D07_3D_MATCH.png)   |
| H       | [photo-match/D08_3D_MATCH.png](bd-web-09r/evidence/photo-match/D08_3D_MATCH.png)   |
| I       | [photo-match/D09_3D_MATCH.png](bd-web-09r/evidence/photo-match/D09_3D_MATCH.png)   |
| J       | [preview/390-general.png](bd-web-09r/evidence/preview/390-general.png)             |
| K       | [preview/768-general.png](bd-web-09r/evidence/preview/768-general.png)             |
| L       | [preview/material-fallback.png](bd-web-09r/evidence/preview/material-fallback.png) |
| LOW     | [preview/390-LOW.png](bd-web-09r/evidence/preview/390-LOW.png)                     |
| BEFORE  | [before/general.png](bd-web-09r/evidence/before/general.png)                       |

Referências originais separadas: [D07](bd-web-09r/evidence/photo-match/D07_REFERENCE.png), [D08](bd-web-09r/evidence/photo-match/D08_REFERENCE.png), [D09](bd-web-09r/evidence/photo-match/D09_REFERENCE.png). Comparações da versão anterior nos mesmos enquadramentos: [D07](bd-web-09r/evidence/photo-match/D07_BASELINE_MATCH.png), [D08](bd-web-09r/evidence/photo-match/D08_BASELINE_MATCH.png), [D09](bd-web-09r/evidence/photo-match/D09_BASELINE_MATCH.png).

Checklist humano: [SITE17-PHOTOREALISTIC-REVIEW.md](bd-web-09r/SITE17-PHOTOREALISTIC-REVIEW.md), inicializado **NOT_TESTED**. Não houve aprovação humana presumida.

## Pendências reais e próximo marco

1. Eliminar a aparência de painéis aplicados, integrar pedra envelhecida e relevo raso documentado e melhorar a materialidade do sarcófago. Os recortes atuais não reproduzem profundidade de talha.
2. Resolver conservadoramente a leitura de molduras/partes superiores nas fotos. Qualquer alteração estrutural exige fonte explícita e não pode deslocar a planta para coincidir com a perspectiva.
3. Repetir o gate visual e submeter a revisão humana. Performance física em dispositivos reais ainda não foi homologada.

O próximo marco previsto é **BD-WEB-10 — WebXR & VR Compatibility**, mas deve aguardar a correção do FAIL visual do BD-WEB-09R. Não foi executado. [VR-READINESS.md](bd-web-09/VR-READINESS.md) registra aumento de polígonos, draw calls e memória, compressão futura e necessidade de avaliar custo estéreo. Não há declaração VR READY ou PHYSICAL MASTER APPROVED.
