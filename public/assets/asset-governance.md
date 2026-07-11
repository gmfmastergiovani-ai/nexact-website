# Asset Governance

## Fonte oficial

`NEXACT_DAM/02_Distribution` ? a origem dos arquivos prontos para uso. `public/assets` ? apenas a c?pia local distribu?vel da plataforma. Nunca inverter este fluxo.

## AI Asset Usage Rules

- Consultar o registry antes de referenciar arquivos.
- Nunca inventar caminhos.
- Nunca utilizar assets `archived` ou `deprecated`.
- Nunca alterar `asset_id`.
- N?o substituir um asset aprovado sem autoriza??o.
- Utilizar fallback quando o asset ainda estiver `pending`.
- N?o registrar caminhos pessoais, credenciais, tokens, dados privados ou URLs tempor?rias.
