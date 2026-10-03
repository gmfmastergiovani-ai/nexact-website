# Corpus CAD-01

Corpus sintético criado para o NEXACT Tools. Nenhum arquivo deriva de projeto, cliente ou desenho real.

- `minimal-r12.dxf`: menor estrutura ASCII válida, AC1009, sem unidades/extents.
- `geometry-ac1027.dxf`: AC1027, metros, layers e geometria LINE/CIRCLE/ARC/LWPOLYLINE com extents golden.
- `blocks-ac1032.dxf`: AC1032, layer com estados, definição de bloco, INSERT e TEXT parcial.
- `unknown-entity.dxf`: entidade sintética não suportada, preservada em contagem/diagnóstico.
- `binary-sentinel.dxf`: sentinel de DXF Binary para recusa explícita.
- `malformed-group.dxf`: group code não numérico.
- `truncated.dxf`: último group code sem valor.

Casos grandes e adversariais de limites são gerados deterministicamente nos testes para não versionar artefatos volumosos.
