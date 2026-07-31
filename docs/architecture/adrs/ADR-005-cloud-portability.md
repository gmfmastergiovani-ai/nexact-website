# ADR-005 — Portabilidade pragmática de cloud

- Status: Aceita
- Data: 2026-07-31

## Decisão

Aplicações usam containers OCI, OpenTelemetry e contratos de dados portáveis. Serviços gerenciados são permitidos atrás de adaptadores quando melhorarem confiabilidade. Kubernetes só será adotado quando a escala/equipe justificar sua complexidade.

## Consequências

A plataforma evita dependência acidental nas regras de negócio, mas não persegue portabilidade absoluta. Migração entre provedores pode exigir adaptadores e operação de dados; decisões específicas deverão gerar ADRs.

