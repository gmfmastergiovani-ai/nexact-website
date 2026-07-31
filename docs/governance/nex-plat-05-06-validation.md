# Plano de validação NEX-PLAT-05/06

Este plano distingue validação de contrato, disponível agora, de validação funcional, que requer NEX-PLAT-02–05 implantadas.

## Executável agora

| Validação | Evidência esperada |
|---|---|
| Consistência documental | `scripts/validate-architecture.ps1` termina com exit code 0 |
| Manifesto | JSON válido, título v1, campos/hash/canais definidos |
| OpenAPI | paths obrigatórios de distribuição e observabilidade presentes |
| Dados | 24 tabelas obrigatórias presentes no DBML |
| Roadmap/PMC | 05/06 `Preparado`, 07 `Planejado` nos dois documentos |
| Segurança | nenhum segredo/endpoint real nos exemplos versionados |

## Gate funcional do Distribution Center

1. Publicar draft → validating → ready → published e rejeitar transição inválida.
2. Upload direto à quarentena; rejeitar extensão/MIME/tamanho/scan incompatíveis.
3. Conferir SHA-256 calculado contra bytes armazenados e detectar corrupção.
4. Assinar em KMS/HSM e verificar com trust root do cliente; rejeitar key/signature inválida.
5. Resolver SO, arquitetura, locale, canal, entitlement, compatibilidade e rollout determinístico.
6. Expirar link, aplicar rate limit e impedir origem direta fora da CDN.
7. Sanitizar Markdown, registrar publicação/retirada/rollback e preservar auditoria.
8. Validar 1366×768 a 2560×1440, DPI 100–200%, teclado e scroll no Admin.

## Gate funcional da Observabilidade

1. Propagar trace W3C por gateway → API → banco/fila → worker e correlacionar erro.
2. Confirmar redaction de Authorization, token, e-mail e payload sensível antes do export.
3. Derrubar dependência controlada e observar readiness, métrica, log, trace e alerta.
4. Exercitar fast/slow burn, deduplicação, silence com expiração e rota on-call.
5. Testar cardinalidade/volume, backpressure do collector e indisponibilidade do backend.
6. Verificar permissões separadas de logs, métricas, traces, alertas e exportação auditada.
7. Validar dashboard, auto-refresh pausável, alternativa textual, teclado e DPI/resolução.
8. Executar incidente simulado, medir detecção/mitigação e atualizar runbook/postmortem.

## Comando local atual

```powershell
pwsh -NoProfile -File scripts/validate-architecture.ps1
```

Testes funcionais não devem ser marcados como aprovados antes de existirem serviço, banco, storage, KMS/CDN, backends de telemetria e Admin integrados.

