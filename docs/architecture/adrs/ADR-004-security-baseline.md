# ADR-004 — Tokens, autorização e segredos

- Status: Aceita
- Data: 2026-07-31

## Decisão

JWT assimétrico curto identifica a sessão; refresh token opaco é rotativo, hashed e protegido contra reuse. Autorização granular é obrigatoriamente validada no backend. Segredos e chaves ficam em secrets manager/KMS, nunca no código ou em variáveis versionadas.

## Consequências

Revogação completa depende da vida curta do access token ou de consulta de estado para operações críticas. Rotação de chaves, relógio, JWKS e recuperação de famílias de token tornam-se responsabilidades operacionais essenciais.

