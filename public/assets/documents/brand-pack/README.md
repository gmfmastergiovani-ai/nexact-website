# NEXACT Assets Pack v1.0

## Objetivo da pasta

Armazenar a cópia distribuível das pranchas oficiais do NEXACT Assets Pack v1.0 usadas pela Plataforma NEXACT como referência visual e, quando aplicável, como imagem oficial temporária até a chegada dos exports individuais.

## Conteúdo esperado

- Pranchas oficiais de logotipos, ícones, favicons, cores, tipografia, hero images, banners, ilustrações, Open Graph, UI assets e componentes.
- Arquivos derivados diretamente do pacote oficial fornecido pela marca.

## Formatos aceitos

- PNG para pranchas oficiais.
- WebP otimizado apenas quando gerado a partir do arquivo oficial e registrado no Asset Registry.

## Dimensões recomendadas

- Manter a dimensão original do NEXACT Assets Pack.
- Para uso em páginas públicas, utilizar `next/image` com width/height definidos ou layout responsivo.

## Convenção de nomenclatura

- Letras minúsculas.
- Kebab-case.
- Sem acentos, espaços ou caracteres especiais.
- Prefixo recomendado: `brand-pack-`.

## Exemplos de arquivos

- `brand-pack-logotypes.png`
- `brand-pack-hero-images-banners.png`
- `brand-pack-social-media-open-graph.png`

## Observações de uso

- Estas pranchas não substituem exports finais individuais como `logo-primary.svg`, `favicon.ico` ou `og-home.jpg`.
- Não recortar, editar ou criar assets derivados sem registro e aprovação.
- Quando existir o asset individual definitivo no DAM, priorizar o arquivo individual em vez da prancha.

## Regras de otimização

- Não criar versões vazias ou simuladas.
- Preservar integridade visual do arquivo oficial.
- Registrar qualquer otimização futura em `asset-registry.json`, `asset-registry.csv` e `ASSET_REGISTRY.md`.

## Restrições de publicação

- Não usar arquivos de `99_Temp`.
- Não referenciar caminhos absolutos do computador do proprietário.
- Usar somente caminhos públicos iniciados por `/assets/`.
