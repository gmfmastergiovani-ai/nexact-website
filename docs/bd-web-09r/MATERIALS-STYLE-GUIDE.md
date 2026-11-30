# Site17 materials style guide

Approved implementation direction before scene changes: geometry-driven, photo-referenced reconstruction.

Stone: desaturated warm limestone (#968b72 to #b6aa8e), non-metallic; roughness 0.86–1.0. Neutral material uses broad multiscale tonal weathering with shallow surface normal and roughness variation, not white-noise paint. Small rounded/beaten edges stay inside original volume bounds. Floors matte dusty stone with contact darkening. Sarcophagus maintains the exact five-volume envelope; its rim and walls use single worn pieces instead of masonry courses. Photo-front relief only; open and empty cavity remains unobstructed.

Photo panels: exact selected original pixels, perspective rectification and downsampling only; do not synthesize, mirror or complete signs. Partial photos are not epigraphic facsimiles. Neutral west/lateral surfaces. No black slates, photo typography or borders.

Light: pale neutral sky fill, warm directional passage-side illumination, moderate contrast, one bounded static shadow map on Standard/High. ACES tone mapping, sRGB color maps/output, linear data maps. No cinematic effects, animation, colored spotlights or SSAO.

LOW: 512px photos, 128px neutral maps, shadows off, ratio <=1.25, anisotropy1. STANDARD: 1024px photos, 256px maps, one1024 shadow, ratio<=1.75, anisotropy4. HIGH: 2048px maximum photos,256px neutral maps, one2048 shadow,ratio<=2,anisotropy8. Same structural geometry, objects, hotspots and unlock in all profiles. Manual quality selector permits recovery. No LOD unless measurements justify its complexity.

## Budget fixed before implementation

LOW <=40000 triangles /40 calls /2MiB texture download /24MiB estimated texture memory.
STANDARD <=80000 triangles /60 calls /5MiB texture download /64MiB memory.
HIGH <=150000 triangles /100 calls /10MiB texture download /128MiB memory.
All profiles: runtime <=450KiB gzip, scene payload<=64KiB; first usable render<=8s desktop /15s emulated mobile; detail readiness<=20s locally. Record actual measurements, including shadow passes and regressions. No universal GPU performance claim.

KTX2/Basis: evaluate measured WebP payload first. Keep FUTURE OPTIMIZATION if transcoder/tooling adds disproportionate cost. No4K. Static scene renders only on changes. Texture/fetch cancellation and disposal required.

## Configuração final medida — 11/09/2026

O parágrafo de perfis acima registra a proposta anterior à implementação. A configuração final usa fotos com dimensão máxima de 512/1024/1536 px em LOW/STANDARD/HIGH; os três mapas neutros compartilhados são de 256 px em todos os perfis. LOW reduz o uso de normal shading e desliga sombras. HIGH ficou abaixo do teto proposto de 2048 px. Os budgets fixados antes da implementação permanecem iguais. Valores reais: evidence/performance.json. O gate visual técnico é FAIL; não há homologação fotorealista ou humana.
