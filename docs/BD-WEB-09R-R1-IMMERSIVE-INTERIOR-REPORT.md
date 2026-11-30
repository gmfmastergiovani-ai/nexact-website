# BD-WEB-09R-R1 — RESULTADO

**FAIL — VISUAL_DIFFERENCE_GATE.** Interior funcional implementado e verificado. Grandes recortes fotográficos continuam perceptíveis; superfícies e sarcófago ainda não produzem ambiente arqueológico convincente. Não homologado visualmente. BD-WEB-10 NÃO EXECUTADO.

## Baseline e preservação

Baseline: codex/bd-web-09r-site17-photorealistic, HEAD 04a01d269759aa299a10c05f04fc87a535e0af2a, FAIL visual anterior preservado. Backup de 2936 arquivos com hashes; localização em evidence/baseline-location.json. Branch atual: codex/bd-web-09r-r1-immersive-interior. Mesmo HEAD final; zero commits nesta etapa.

D05 R5 e D06 R4: autoridade horizontal. D07 entrada, D08 antecâmara e D09 câmara/sarcófago: autoridade visual. D10 e D13: apoio complementar. Sete fontes reabertas e hashes preservados em evidence/source-files.json. D01–D40 não alterados; D41 não criado.

28 volumes estruturais preservados byte a byte no módulo estrutural, escala 1 unidade = 1 metro, posições, eixos, origem, hotspots, unlock e câmeras Archive preservados. Não houve alteração de planta para encaixar fotografias.

## Envelope, modos e estações

Interior é principal; Vista de Arquivo preserva o corte anterior. Envelope separado: 18 representações de paredes completas, cinco coberturas neutras, três vergas somente em aberturas existentes. Altura 2,60 m é convenção interpretativa explicitada ao jogador. Classificações e dimensões em ARCHITECTURAL-ENVELOPE-MANIFEST.md e evidence/architectural-envelope.json. Nenhuma nova câmara, corredor ou porta.

Estações Entrada, Antecâmara e Câmara funerária: observador fixo, FOV natural, olhar limitado, sem translação livre; reduced motion imediato. Câmera não é ferramenta de medição. Canvas maior; modos, qualidade, estações e ajuda editorial; lista textual continua utilizável.

## Materiais, integração e iluminação

81 novos mapas privados: albedo/máscara, normal e roughness em três qualidades, nove regiões-fonte; 21 assets anteriores preservados, total 102. Retificação, compressão de iluminação e feather irregular determinísticos. Nenhum hieróglifo sintetizado. Normal é aproximação visual derivada de luminância, sem profundidade métrica. Microtextura neutra deriva de pedra não inscrita; parede oeste permanece neutra. Manifesto registra origem, transformação, bytes e hashes.

**Painéis retangulares ainda perceptíveis: SIM.** Feather suaviza bordas, mas não elimina contraste de frequência/tonalidade entre recorte e pedra. Normal/roughness existem, porém o relevo não é convincente de perto. Sarcófago permanece aberto e vazio, com contato sombreado, mas bordas e corpo ainda prismáticos e frente decorada pouco integrada. Iluminação interior, sombra de contato e sombras por perfil melhoram profundidade; não resolvem a integração.

## Gate visual explícito

| Pergunta | Resposta |
|---|---|
| Interior principal e reconhecível como recinto? | SIM |
| Archive preservado? | SIM |
| Teto e vergas classificados? | SIM |
| D07 reconhecível? | PARTIAL |
| D08 reconhecível? | PARTIAL |
| D09 reconhecível? | PARTIAL |
| Recortes deixaram de ser evidentes? | NÃO |
| Superfícies parecem contínuas? | NÃO |
| Relevo e sarcófago convincentes? | NÃO |
| Deixou de parecer predominantemente maquete texturizada? | NÃO |

BD09 → BD09R: texturas sobre volumes; FAIL anterior. BD09R → R1: avanço espacial com cobertura e observador interior; FAIL visual permanece. Ver PHOTO-MATCH-R2-REPORT.md e três séries originais em evidence/visual-comparison.

## Performance medida

Desktop 1440×900, estação funerária, canvas 1380×628:

| Perfil | Triângulos | Draw calls | Texturas + sombras estimadas | Download texturas |
|---|---:|---:|---:|---:|
| LOW | 7456 | 18 | 12.86 MiB | 422192 B |
| STANDARD | 14904 | 32 | 56.18 MiB | 1308604 B |
| HIGH | 14904 | 32 | 148.22 MiB | 2437780 B |

Entrada STANDARD: 17090 triângulos, 57 draw calls, primeiro render 586 ms, materiais 1292 ms. Os números variam por estação e viewport; não são um máximo universal. Detalhes dos três viewports e runtime gzip em evidence/performance-r1.json. 31 texturas/14 materiais no interior. Memória é estimativa GPU de mapas decodificados, mipmaps e sombras; não memória total do processo. Sem 4K. KTX2 adiado: downloads atuais abaixo de 2,4 MiB por perfil, mantendo custo medido sem introduzir decoder; HIGH se aproxima do orçamento de memória. Dispositivos físicos/VR NÃO TESTADOS.

## Fairness e regressões

Measurement: sem ferramenta de medir, coordenadas ou respostas no UI. Checkpoint independence: PASS. COMPLETE WITHOUT 3D: PASS nos fluxos automatizados; não substitui playtest físico. Account/license, progresso durável/HMAC, hints e playtest: PASS. 21 gates em evidence/regression-run.json incluem host/standalone, segurança, reinício, backup/restauração isolada, migração, manutenção e auditorias das três bases. Dados comerciais não apagados; fixtures de playtest isoladas.

Protected assets: autorização por conta/licença/CP01 em todas as variantes; negativo sem sessão, sem licença, antes do unlock e após revogação. Assets fora de public; photo-match privado. Spoiler audit sem achados, fontes portáteis idênticas (182 arquivos cada), geometria congelada PASS. Sem novos eventos de telemetria nem chamadas externas inesperadas.

## Testes, build e browser

423 testes PASS em 23 arquivos: 393 existentes preservados + 30 novos. Lint e typecheck PASS. Builds principal, host e standalone PASS. Preview principal usa .next-r1 porque um arquivo antigo de .next estava bloqueado pelo ambiente Windows; cache antigo preservado, sem exclusão forçada. Configuração, ignores e tipos atualizados.

Mobile 390, tablet 768, desktop 1440: PASS automatizado em Edge/SwiftShader. Login/licença/unlock, três estações, hotspots, Archive, LOW/STANDARD/HIGH, fechar, refresh e reabrir verificados. Sem overflow ou erros de console nas capturas finais. Acessibilidade: teclado, Tab sem aprisionamento, foco e scroll restaurados, controles rotulados e reduced motion PASS. Falha de carregamento, fallback de materiais e perda WebGL/retry preservando modo/estação/qualidade PASS. Evidências em preview/keyboard-and-failure.json e screenshots.json. Leitor de tela humano e aparelhos físicos NÃO TESTADOS.

## Preview e human gates

http://127.0.0.1:3108/beyonddiscovery/archive/bd-101/record/fa-04 → Abrir reconstrução 3D. Preview ativo; mesma autenticação e licença. Nenhum envio de e-mail nesta etapa.

CP01_PLAYER_BLIND, CP02_PHYSICAL_OVERLAY, CP03_PLAYER_BLIND e SITE17_IMMERSIVE_INTERIOR_REVIEW: NOT_TESTED. Gates humanos históricos preservados. Nenhum PASS técnico convertido em aprovação humana.

## Pendências reais e próximo marco

Integrar decoração às superfícies sem contorno de recorte; compatibilizar tom e densidade de detalhe; melhorar resposta de relevo sob luz móvel; integrar bordas/corpo do sarcófago sem inventar iconografia. Repetir comparações D07–D09 e A–L após correção. Medição em dispositivos físicos e revisão humana continuam pendentes.

**NÃO iniciar BD-WEB-10.** Sem WebXR, VR, teleport, headset, publicação, release ou tag. Status final FAIL, não BLOCKED_BY_ENVIRONMENT.
