# R2 — planning budget antes da implementação

LOW: 50k triângulos / 45 draw calls / 32 MiB texturas+sombras / 3 MiB download.
STANDARD: 120k / 80 / 80 MiB / 7 MiB.
HIGH: 220k / 120 / 160 MiB / 12 MiB.
Runtime 500 KiB gzip; scene 64 KiB; primeiro render 8s desktop /15s mobile; detalhes 20s local.
Os valores são metas, não homologação de GPU ou VR. Contar shadow passes. Preservar Archive e estações R1.

Família pétrea contínua em coordenadas de mundo; desgaste volumétrico limitado e inset, superfícies de relevo na face arquitetônica inteira, sem albedo fotográfico opaco. Height proxy remove baixa frequência luminosa, limita amplitude e tem profundidade somente gráfica. Geometria rasa em LOW/STANDARD/HIGH, sem repetição de inscrições. Normal bump deriva do mesmo proxy, roughness neutra contínua. Ablação privada separa base, macro, relevo e detalhe fotográfico localizado.
