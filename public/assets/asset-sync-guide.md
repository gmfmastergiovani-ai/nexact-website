# Asset Sync Guide

O diret?rio local externo do propriet?rio n?o ? acess?vel em produ??o e n?o deve aparecer no c?digo.

Fluxo manual oficial:

1. Validar que o arquivo est? aprovado no NEXACT_DAM.
2. Copiar de `NEXACT_DAM/02_Distribution` para `public/assets`.
3. Usar caminhos p?blicos iniciados por `/assets/`.
4. Verificar arquivos novos, alterados e removidos antes de sobrescrever.
5. Nunca sobrescrever assets aprovados sem atualiza??o de vers?o e autoriza??o.
6. Atualizar registry, matrix, checklist e hist?rico ap?s a c?pia.
7. Rodar `npm run assets:validate`.

N?o existe sincroniza??o autom?tica dependente do computador local nesta Sprint.
