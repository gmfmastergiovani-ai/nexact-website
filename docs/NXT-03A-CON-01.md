# NXT-03A.1 — CON-01 Conversor de Unidades de Engenharia

**Status:** implementação concluída; CON-01 promovido para `available`/indexável após aprovação dos gates  
**Data:** 28 de setembro de 2026  
**Escopo:** primeira ferramenta produtiva NXT, local-first e sem login  
**Progresso estimado do programa NXT:** 35% — NXT-03A está parcialmente concluído; CAL-01 permanece para NXT-03A.2.

## Resultado

CON-01 converte 38 unidades em sete grandezas. A ferramenta usa o pipeline do NXT-02, executa integralmente no navegador e carrega sua engine somente na primeira conversão. Nenhum valor ou resultado é persistido ou enviado. Analytics permanece desligado.

CAL-01 e as outras 26 ferramentas não receberam engines. Não houve banco, migration, autenticação, deploy ou release.

## Matriz metrológica

Para todas as unidades desta versão:

```text
valor_canônico = valor_origem × fator
valor_destino = valor_canônico ÷ fator_destino
```

Todas as transformações da matriz inicial são multiplicativas. Temperatura foi deliberadamente excluída por exigir transformação afim e por não fazer parte das sete grandezas aprovadas.

| Grandeza    | Canônica | Unidade                                  | Símbolo  | Fator para a canônica | Aliases principais                                             | Referência  |
| ----------- | -------- | ---------------------------------------- | -------- | --------------------: | -------------------------------------------------------------- | ----------- |
| Comprimento | m        | milímetro                                | mm       |                 0,001 | milimetro, milímetros                                          | Inmetro SI  |
| Comprimento | m        | centímetro                               | cm       |                  0,01 | centimetro, centímetros                                        | Inmetro SI  |
| Comprimento | m        | metro                                    | m        |                     1 | metro, metros                                                  | BIPM SI     |
| Comprimento | m        | quilômetro                               | km       |                 1.000 | quilometro, quilômetros                                        | Inmetro SI  |
| Comprimento | m        | polegada internacional                   | in       |                0,0254 | inch, polegada(s)                                              | NIST SP 811 |
| Comprimento | m        | pé internacional                         | ft       |                0,3048 | foot, feet, pé(s)                                              | NIST SP 811 |
| Área        | m²       | milímetro quadrado                       | mm²      |              0,000001 | milimetro quadrado, mm²                                        | Inmetro SI  |
| Área        | m²       | centímetro quadrado                      | cm²      |                0,0001 | centimetro quadrado, cm²                                       | Inmetro SI  |
| Área        | m²       | metro quadrado                           | m²       |                     1 | metro quadrado, m²                                             | BIPM SI     |
| Área        | m²       | hectare                                  | ha       |                10.000 | hectare(s)                                                     | BIPM SI     |
| Área        | m²       | quilômetro quadrado                      | km²      |             1.000.000 | quilometro quadrado, km²                                       | Inmetro SI  |
| Área        | m²       | pé quadrado internacional                | ft²      |            0,09290304 | square foot, pé(s) quadrado(s)                                 | NIST SP 811 |
| Volume      | m³       | centímetro cúbico                        | cm³      |              0,000001 | centimetro cubico, cc, cm³                                     | Inmetro SI  |
| Volume      | m³       | mililitro                                | mL       |              0,000001 | mililitro(s)                                                   | Inmetro SI  |
| Volume      | m³       | litro                                    | L        |                 0,001 | litro(s)                                                       | BIPM SI     |
| Volume      | m³       | metro cúbico                             | m³       |                     1 | metro cubico, m³                                               | BIPM SI     |
| Volume      | m³       | pé cúbico internacional                  | ft³      |        0,028316846592 | cubic foot, pé(s) cúbico(s)                                    | NIST SP 811 |
| Volume      | m³       | galão líquido dos EUA                    | gal (US) |        0,003785411784 | US gallon, galão americano                                     | NIST SP 811 |
| Massa       | kg       | grama                                    | g        |                 0,001 | grama(s)                                                       | Inmetro SI  |
| Massa       | kg       | quilograma                               | kg       |                     1 | quilograma(s)                                                  | BIPM SI     |
| Massa       | kg       | tonelada                                 | t        |                 1.000 | tonelada(s), tonelada métrica                                  | BIPM SI     |
| Massa       | kg       | libra avoirdupois                        | lb       |            0,45359237 | pound, libra(s)                                                | NIST SP 811 |
| Pressão     | Pa       | pascal                                   | Pa       |                     1 | pascal(s)                                                      | BIPM SI     |
| Pressão     | Pa       | quilopascal                              | kPa      |                 1.000 | quilopascal(s)                                                 | Inmetro SI  |
| Pressão     | Pa       | megapascal                               | MPa      |             1.000.000 | megapascal(s)                                                  | Inmetro SI  |
| Pressão     | Pa       | bar                                      | bar      |               100.000 | bar, bares                                                     | NIST SP 811 |
| Pressão     | Pa       | atmosfera padrão                         | atm      |               101.325 | atmosfera padrão                                               | NIST SP 811 |
| Pressão     | Pa       | quilograma-força por centímetro quadrado | kgf/cm²  |              98.066,5 | quilograma-força por centímetro quadrado                       | NIST SP 811 |
| Pressão     | Pa       | libra-força por polegada quadrada        | psi      |       6.894,757293168 | pound-force per square inch, libra-força por polegada quadrada | NIST SP 811 |
| Vazão       | m³/s     | litro por segundo                        | L/s      |                 0,001 | litro por segundo, lps                                         | Inmetro SI  |
| Vazão       | m³/s     | litro por minuto                         | L/min    |            0,001 ÷ 60 | litro por minuto, lpm                                          | Inmetro SI  |
| Vazão       | m³/s     | metro cúbico por segundo                 | m³/s     |                     1 | metro cúbico por segundo                                       | BIPM SI     |
| Vazão       | m³/s     | metro cúbico por hora                    | m³/h     |             1 ÷ 3.600 | metro cúbico por hora                                          | Inmetro SI  |
| Vazão       | m³/s     | galão líquido dos EUA por minuto         | gpm (US) |   0,003785411784 ÷ 60 | US gallon per minute, gpm                                      | NIST SP 811 |
| Ângulo      | rad      | radiano                                  | rad      |                     1 | radiano(s)                                                     | BIPM SI     |
| Ângulo      | rad      | grau                                     | °        |               π ÷ 180 | grau(s), degree                                                | BIPM SI     |
| Ângulo      | rad      | grado                                    | gon      |               π ÷ 200 | grado(s), gon                                                  | BIPM SI     |
| Ângulo      | rad      | minuto de arco                           | ′        |            π ÷ 10.800 | minuto de arco, arcminute                                      | BIPM SI     |

### Fontes primárias

- [BIPM — SI Brochure, 9ª edição](https://www.bipm.org/en/publications/si-brochure), incluindo grau, litro, hectare e tonelada;
- [Inmetro — Sistema Internacional de Unidades, tradução luso-brasileira](https://www.gov.br/inmetro/pt-br/assuntos/metrologia-cientifica/documentos-tecnicos-em-metrologia/si_versao_final.pdf);
- [NIST SP 811 — Appendix B, Conversion Factors](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors), incluindo pé/polegada internacionais, libra, galão líquido dos EUA, psi e gpm.

O pé usado é o internacional (`0,3048 m` exato), não o antigo U.S. survey foot. “Galão” sempre aparece qualificado como líquido dos EUA para não confundir com o galão imperial.

## Arquitetura

```text
ToolShell (Server Component)
└── Con01Tool (Client Component, chunk específico)
    ├── matrix/model/share (dados e regras leves)
    └── loadCon01Engine()
        └── import("./engine") somente ao converter
            └── pipeline NXT-02 puro, sem React
```

O catálogo não importa a engine. A engine importa diretamente parsing, pipeline, units, precision e issues do framework para evitar barrels no caminho crítico. Seu fluxo é:

```text
texto pt-BR → número → validação dimensão/unidades → canônica → destino → formatação
```

Trocar de grandeza redefine unidades e limpa o valor, evitando reinterpretar silenciosamente uma medida. Inverter troca origem/destino e recalcula quando a entrada é válida.

## Precisão e limites numéricos

- estado interno: `number` IEEE 754 de dupla precisão;
- arredondamento: apenas na apresentação, de 0 a 8 casas;
- números menores que a resolução visual ou maiores/iguais a `10¹⁵` usam notação científica;
- casas exibidas não representam algarismos significativos, tolerância ou incerteza metrológica;
- negativos são aceitos como transformação matemática; a ferramenta não declara plausibilidade física;
- não há validação de calibração, temperatura, densidade ou condições ambientais.

## Interface, privacidade e compartilhamento

A interface permite grandeza, valor, origem, destino, inversão, precisão, conversão, cópia, limpeza, reset e compartilhamento. Inputs e botões são nativos, possuem labels, foco e operação por teclado; resultado e avisos usam regiões ARIA.

O estado compartilhado contém apenas versão, grandeza, valor escalar, unidades e precisão. Não contém resultado, coordenadas, arquivo, nome de arquivo ou dado de conta. URLs são validadas novamente ao abrir. Web Share possui fallback para clipboard inclusive quando a API existe, mas falha no contexto atual.

Nada é persistido. Analytics continua desligado.

## SEO e descoberta

- canonical: `/tools/conversor-unidades-engenharia`;
- metadata específica e `WebApplication` JSON-LD para a ferramenta gratuita;
- conteúdo visível: finalidade, uso, grandezas, exemplos, metodologia, fontes, limitações e FAQ relevante;
- catálogo `/tools`, categoria `/tools/categoria/conversores` e CON-01 entram no sitemap somente com `NXT_ENABLED=true`;
- combinações de unidades não geram páginas separadas;
- as outras 27 ferramentas continuam não indexáveis.

## Casos cobertos

- fator golden independente para todas as 38 unidades;
- sete conversões profissionais de referência;
- identidade e ida/volta para toda unidade;
- zero, negativos, valores pequenos e grandes;
- parsing pt-BR e ambiguidade;
- precisão interna versus apresentação;
- aliases e incompatibilidade de grandezas;
- troca, inversão e reset;
- share válido, adulterado e com versão incompatível;
- copy/share fallback do framework;
- controles, conteúdo, ARIA, teclado e responsividade;
- lazy loading, isolamento do catálogo, metadata, canonical, sitemap e robots;
- regressões NXT-01/NXT-02.

## Verificações finais

| Verificação                  | Resultado                                                                                                        |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Testes CON-01/NXT            | PASS — 75/75; 38 golden unitários e regressões NXT-01/NXT-02                                                     |
| Lint                         | PASS — zero warning                                                                                              |
| Typecheck                    | PASS                                                                                                             |
| Prettier                     | PASS                                                                                                             |
| Build com `NXT_ENABLED=true` | PASS — 144 páginas geradas; rotas `/tools` dinâmicas                                                             |
| Suíte global                 | 489 passaram, 34 pulados e uma falha externa preexistente                                                        |
| Bundle                       | PASS — engine isolada em chunk de 3.597 bytes, ausente dos entries de catálogo/categoria; nenhum parser proibido |
| Desktop 1440×900             | PASS — conteúdo, conversão e reflow sem overflow                                                                 |
| Mobile 390×844               | PASS — formulário empilhado, conversão e reflow sem overflow                                                     |
| Teclado                      | PASS — conversão e inversão por Enter                                                                            |
| Console/overlay              | PASS — nenhum erro ou overlay                                                                                    |

## Gate de disponibilidade

Decisão: **`available` e indexável**, condicionada à flag global `NXT_ENABLED` e sem deploy neste marco. A decisão se apoia na matriz documentada, golden tests, conteúdo metodológico, validação desktop/mobile, isolamento lazy e ausência de nova regressão NXT. Caso uma verificação final introduza falha atribuível ao CON-01, o status deve voltar para `coming-soon` antes da entrega.

A suíte final não introduziu falha atribuível ao CON-01. A única falha é a mesma do baseline em `tests/integration/beyond-discovery-account.test.ts`, caso `legacyTestEntitlement` (`true` esperado, `false` recebido); Beyond Discovery não foi alterado.

## Riscos e próximos passos

1. Revisão metrológica humana continua recomendada antes de comunicação pública ampla.
2. IEEE 754 é adequado para esta matriz, mas não substitui software metrológico com propagação de incerteza.
3. Novas grandezas devem entrar em lotes pequenos com fonte e golden tests; temperatura precisa de transformações explícitas próprias.
4. A falha externa `beyond-discovery-account.test.ts / legacyTestEntitlement` permanece fora do escopo.

Próximo passo recomendado: **NXT-03A.2 — CAL-01**, sem ampliar CON-01 até haver dados de uso ou demanda profissional validada.
