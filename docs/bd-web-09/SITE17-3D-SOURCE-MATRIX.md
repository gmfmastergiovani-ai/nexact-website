# Site 17 — matriz de fontes

Auditoria em 10/09/2026, antes da modelagem. Foram lidas integralmente as páginas de D05 R5, D06 R4, D10 R1 e D13 R1; D07/D08/D09 são imagens PNG físicas, não PDFs. Todas as sete fontes foram inspecionadas visualmente. Não foram editadas. Hashes e caminhos em evidence/source-files.json.

| Elemento                            | Fonte               | Evidência                                                | Classificação          | Implementação                                                                                  |
| ----------------------------------- | ------------------- | -------------------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------- |
| Corredor 01 / entrada               | D05 R5 p1           | 6,80 × 1,45 m anotados                                   | DOCUMENTED             | Planta retangular, conexão norte à antecâmara                                                  |
| Antecâmara                          | D05 R5 p1           | 4,20 × 3,60 m                                            | DOCUMENTED             | Planta centrada no eixo de entrada                                                             |
| Câmara lateral                      | D05 R5 p1           | 3,20 × 2,65 m; P1 0,55 m                                 | DOCUMENTED             | Volume a oeste, distância de faces P1 preservada; não se inventa porta de conexão              |
| Corredor 02                         | D05 R5 p1           | 4,85 × 1,35 m                                            | DOCUMENTED             | Ligação antecâmara → câmara funerária                                                          |
| Câmara funerária                    | D05 R5 p1           | 5,10 × 4,40 m                                            | DOCUMENTED             | Retângulo ao sul, alinhamento aproximado como desenho                                          |
| Parede oeste                        | D13 R1 p1           | Face oeste da câmara funerária documentada               | DOCUMENTED             | Face arquitetônica com hotspot, sem inscrição                                                  |
| Sarcófago aberto/vazio              | D09 H17-09          | Legenda explícita; imagem sem tampa e conteúdo           | DOCUMENTED             | Recipiente aberto sem restos/tesouro                                                           |
| Posição aproximada do sarcófago     | D05/D09             | Símbolo no interior e fotografia                         | SUPPORTED_INFERENCE    | Próximo ao centro da câmara; localização não levantada                                         |
| Forma geral do sarcófago            | D09                 | Recipiente pétreo retangular                             | SUPPORTED_INFERENCE    | Cinco prismas; dimensões externas 2,60 × 1,50 m e altura aproximada 1,16 m interpretativas     |
| Deslocamento lateral do corredor 02 | D05                 | Conexão próxima à face leste da antecâmara               | SUPPORTED_INFERENCE    | Alinhamento da face leste; não medido graficamente                                             |
| Altura e paredes                    | D07–D09; D05        | Fotos mostram paredes; nenhuma altura métrica segura     | NEUTRAL_RECONSTRUCTION | Altura convencional 2,60 m, paredes visuais 0,25 m; não reproduz espessuras de levantamento P2 |
| Corte de observação                 | Convenção editorial | Necessário para ver espaços em órbita                    | NEUTRAL_RECONSTRUCTION | Plano de corte visual em y=1,55 m; cobertura omitida, não afirmada ausente no sítio            |
| Pedra / juntas / cor                | D07–D09             | Superfícies pétreas e cursos aparentes                   | NEUTRAL_RECONSTRUCTION | Material fosco genérico, juntas discretas, cor não extraída como dado arqueológico             |
| Iluminação                          | D07–D09             | Legendas mencionam luz natural                           | NEUTRAL_RECONSTRUCTION | Luz hemisférica + direcional para leitura; sem reconstituição solar ou ritual                  |
| Inscrições                          | D13 e D07–D09       | Sinais documentados mas reconstrução integral não segura | DOCUMENTED             | Omitidas; referência física acessível; nenhum glifo inventado                                  |
| Objetos móveis e blocos soltos      | D10 / D07–D09       | Inventário sem posições seguras; fotografias com blocos  | DOCUMENTED             | Omitidos, nenhuma distribuição inventada                                                       |
| Levantamento Bell                   | D06 R4              | Afastamentos R não são distâncias diretas                | DOCUMENTED             | Não vira malha, sobreposição ou vetor na cena; valores e solução ausentes                      |

## Discrepâncias e limites

D07 e D08 dizem vista oeste → leste, enquanto D05 representa o percurso dominante norte → sul. O 3D usa a topologia/orientação de D05; as fotos sustentam somente aparência e elementos identificados. Não forçar conciliação nem criar passagens para fazê-la. O desenho lateral não demonstra uma porta: o volume fica fechado. Não usar escala gráfica para completar distâncias. P1 anotado é mantido na distância entre faces; outras espessuras são convenções visuais explicitamente não topográficas.

## Coordenadas internas

1 unidade = 1 metro. Origem no centro do piso da antecâmara; +X leste, +Y acima, +Z sul; norte = -Z. D05 fornece dimensões dos pisos. Corredor 01 centro (0,-5,20) em X/Z; corredor 02 (1,425;4,225); funerária (1,425;8,85); lateral (-4,25;0). Esses valores só estão na projeção protegida após CP01. Nenhum controle de medição ou rótulo numérico. A cena não é instrumento de conferência dimensional.

## BD-WEB-09R photographic appearance extension — 11/09/2026

Historical BD09 rows above are preserved. Geometry remains byte-identical; appearance-only additions below.

| Element                              | PHOTO REFERENCE          | PHOTO REGION                           | VISUAL CLASSIFICATION                   | Usage / limitation                                                               |
| ------------------------------------ | ------------------------ | -------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------- |
| Entry inner surfaces                 | D07                      | left/right wall quadrilaterals p01/p02 | PHOTO-REFERENCED INTERPRETATION         | Exact selected signs once; no synthesis; partial perspective correction          |
| Antechamber inner surfaces           | D08                      | left/right p03/p04                     | PHOTO-REFERENCED INTERPRETATION         | Interpretative vertical fit, no new clue                                         |
| Burial far/right surfaces            | D09                      | p05/p06                                | PHOTO-REFERENCED INTERPRETATION         | Compass attribution approximate; never applied to west wall                      |
| Sarcophagus front                    | D09                      | p07 front winged motif and bands       | PHOTO-REFERENCED INTERPRETATION         | Source pixels only; unchanged five-volume envelope, open and empty               |
| Stone rounding/weathering            | D07/D08/D09              | general stone, not signs               | SURFACE DETAIL / NEUTRAL_RECONSTRUCTION | Inset edges, normal/roughness, no metric claims                                  |
| Four vessels and ten-edge-object set | D08/D09; blocks also D07 | visible edge groups                    | SUPPORTED_INFERENCE                     | Four vessels, six larger blocks; 48 small fragments; approximate positions/sizes |
| West/lateral walls                   | D13 / D05                | no safe photo attribution              | NEUTRAL_RECONSTRUCTION                  | No glyph replication or D13 sequence in 3D                                       |

Exact quads, source hashes, transforms and asset hashes: ../bd-web-09r/evidence/texture-manifest.json. D10 recovered catalogue objects are not placed without in-situ support. Technical visual gate FAIL; human gate NOT_TESTED. No historical approval overwritten.

## R1 ADDENDUM — envelope e integração interior

Ver ../bd-web-09r-r1/ARCHITECTURAL-ENVELOPE-MANIFEST.md e ../bd-web-09r-r1/evidence/asset-manifest.json. Altura convencional e cobertura plana: NEUTRAL_RECONSTRUCTION; vergas nos vãos existentes: SUPPORTED_INFERENCE; nenhum novo dado métrico. A classificação DOCUMENTED das pegadas horizontais anteriores continua válida.

| Elemento | PHOTO REFERENCE / REGION | VISUAL CLASSIFICATION | Observação |
|---|---|---|---|
| Parede frontal da antecâmara | D08, quadrilátero q08 à esquerda da abertura | PHOTO-REFERENCED INTERPRETATION | Sem duplicar regiões anteriores ou inventar vão |
| Microestrutura pétrea neutra | D07, teto sem sinais, q00 | NEUTRAL_RECONSTRUCTION / VISUAL APPROXIMATION | Macrocontraste suprimido, repetição de granulação sem sinais; não afirma fissuras reais |
| Normal / roughness / máscaras | D07/D08/D09, mesmos recortes documentados | SURFACE_DETAIL / VISUAL APPROXIMATION | Sem profundidade métrica; feather irregular e contraste tonal normalizado |
| Estações interiores | Pisos D05; observador convencional | NEUTRAL_RECONSTRUCTION | Três posições fixas; não são estações de levantamento nem destinos XR homologados |
