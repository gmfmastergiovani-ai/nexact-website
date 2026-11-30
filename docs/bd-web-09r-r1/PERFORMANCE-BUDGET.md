# R1 — orçamento anterior à implementação

Baseline: BD-WEB-09R, FAIL visual; nenhum retorno ao BD09. A geometria horizontal permanece congelada. Acréscimos: envelope superior separado, teto neutro, três estações, integração de albedo/normal/roughness e iluminação interior. Altura de 2,60 m é convenção, não medida arqueológica.

| Perfil | Triângulos submetidos | Draw calls | Memória texturas/sombras | Download |
|---|---:|---:|---:|---:|
| LOW | 65.000 | 75 | 32 MiB | 3 MiB |
| STANDARD | 120.000 | 110 | 80 MiB | 7 MiB |
| HIGH | 150.000 | 140 | 160 MiB | 12 MiB |

Runtime gzip até 500 KiB; scene JSON até 64 KiB. Primeiro render até 8 s desktop / 15 s mobile emulado; materiais até 20 s local. Medir antes/depois, contar sombras e memória decodificada. HIGH não é requisito para reconhecer ambiente. Nenhuma promessa de FPS VR ou GPU física.

Albedo limitado a 512/1024/1536 px; mapas derivados a 128/256/512 px. Normal derivado é aproximação visual sem profundidade métrica. Máscara irregular com feather deve integrar fronteiras. KTX2 será reavaliado com o custo final; não instalar pipeline sem benefício demonstrado.

Teto neutro; vergas apenas nos encontros dos vãos existentes. Paredes inteiras no interior, corte anterior no arquivo. Esta exploração não oferece locomoção livre nem câmera de medição. Movimentos de estação imediatos em todos os modos, inclusive reduced motion.
