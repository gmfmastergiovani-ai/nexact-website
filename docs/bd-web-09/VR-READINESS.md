# Preparação para BD-WEB-10

WebXR não implementado. 1 unidade interna = 1 metro; +Y para cima, +X leste e +Z sul; origem no piso da antecâmara. SceneConfig independente de React; volumes e materiais separados de câmera, renderer e seleção. Three.js é o runtime desktop/mobile WebGL2. SceneInteraction abstrai select/activate/focus, vista, reset, orbit, zoom e pan. Hotspots são projetados no servidor pelo progresso e licença.

Próximo marco precisará câmera XR estereoscópica sem os limites de órbita, troca do corte editorial por cobertura documentada/interpretativa, seleção por raios de controllers e gaze fallback, testes reais de escala/altura, standing/seated e reset de orientação. Teleportação será padrão; snap turn padrão opcional, sem smooth locomotion neste marco. Candidatos de teleportação devem ser superfícies caminháveis documentadas e validadas, nunca volumes não modelados. Nenhum candidato de navegação foi presumido seguro.

A camada de seleção pode consumir id de hotspot sem depender do mouse. Implementar occlusion/raycast de acordo com modelo XR no BD10; atualmente a seleção é uma lista textual acessível com foco espacial. Não existe sessão XR, botão ENTER VR, controllers ou teleportação.

Budget preliminar desktop não homologa headset: medir draw calls/triângulos/fill rate em estéreo, latência, conforto, referência do piso e escala em dispositivo real. Manter fallback desktop/mobile e textual, revalidar autorização de assets e impedir fontes futuras de aparecer em glTF metadata, nomes e URLs. SITE17_3D_VISUAL_REVIEW humano permanece NOT_TESTED até revisão do proprietário.

## BD-WEB-09R impact — 11/09/2026

No WebXR, controllers, teleport or VR implementation. Scale, scene graph authority, interaction abstraction and camera bounds retained. The same28 structural volumes and all editorial hotspots remain in every profile.

LOW: 33006 submitted triangles /24 calls,7 protected512px photo textures plus3 shared256px neutral maps; normal shading reduced; shadows off; approximately8.8MiB estimated texture memory. STANDARD/HIGH:65782 submitted triangles /40 calls including shadow pass; one1024/2048 map;7 photo variants at1024/1536 maximum; approximately40.2/103.2MiB estimated texture/shadow memory. There are12 material definitions,10 textures; details use instancing. Geometry is not multiplied for quality. Source geometrical triangles exclude repeated shadow submission, whereas browser metrics include it.

No LOD: geometry is below budgets; introducing transitions is not justified yet. WebP per open173302/562106/891868bytes; KTX2/Basis remains FUTURE OPTIMIZATION for GPU compression and stereo memory, not needed for current network budget. Verify actual headset memory/fill rate and doubled stereo draw cost later. Local Edge+SwiftShader timing is not physical GPU certification.

Every photographic variant reuses account/license/CP01 authorization and private/no-store responses. Assets remain outside public and photo-match only exists in a private ephemeral test process. Portable deployment must include the traced assets directory.

SITE17_PHOTOREALISTIC_VISUAL_REVIEW = NOT_TESTED; technical visual-difference gate FAIL. BD09R does not mean VR READY, PHYSICAL MASTER APPROVED or permission to begin BD-WEB-10.

## BD-WEB-09R-R2 impact — 11/09/2026

R2: 39 secondary surface entries, merged neutral solids and eight unique shallow-relief faces. Scale/origin/structural module and R1 stations preserved. LOW/STANDARD/HIGH tessellation fixed by selected profile; no dynamic LOD. Active materials13, active textures12/13/13. Close-up submitted triangles24254/102294/189462; draw calls16/35/35, including shadow passes. See ../bd-web-09r-r2/evidence/performance-r2.json for decoded memory and other views.

Bounded photo-derived proxy is not measured carving depth. KTX2 not implemented; stereo could increase geometry/shadow/fill-rate cost, and physical GPU memory remains untested. LOW candidate only, no headset certification. Visual gate FAIL: generic surfaces and illegible relief, coffin still prism-like. No BD-WEB-10, WebXR, VR, teleport or controllers. Owner decision required before any further visual intervention. SITE17_ARCHAEOLOGICAL_SURFACE_REVIEW=NOT_TESTED.
