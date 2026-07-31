# ADR-001 — Monólito modular como ponto de partida

- Status: Aceita
- Data: 2026-07-31

## Contexto

A plataforma precisa atender vários produtos, crescer horizontalmente e manter baixo acoplamento, mas começa sem carga operacional medida nem equipes independentes por domínio.

## Decisão

Adotar monólito modular stateless com fronteiras de domínio, interfaces públicas internas, eventos versionados e propriedade exclusiva de escrita. API, workers e Admin são unidades implantáveis separadas. Módulos podem ser extraídos sem mudar seus contratos quando houver evidência operacional/organizacional.

## Consequências

Reduz custo distribuído inicial e simplifica transações locais. Exige testes arquiteturais contra imports/tabelas cruzadas e disciplina na modularidade. Escala horizontal do processo inteiro pode desperdiçar recursos antes da extração seletiva.

