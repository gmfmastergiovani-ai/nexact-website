# Módulos da Plataforma

Esta pasta concentra registros lógicos de módulos que atravessam várias camadas da aplicação.

Cada domínio futuro deverá expor uma API pública limitada e separar `application`, `domain`, `infrastructure` e `presentation` conforme o Documento Mestre.

## Fase 2

A Fase 2 está registrada em `phase-2/` e prepara a Plataforma NEXACT para atuar como backend compartilhado do ecossistema.

Escopo preparado:

- Banco de Dados Central
- NEXACT ID
- NEXACT Admin
- APIs
- Licenciamento
- Gerenciamento de Dispositivos
- Distribuição de Instaladores
- Atualizações
- Feedback
- Futuros produtos do ecossistema

Esses módulos não alteram a experiência pública por si só; eles documentam limites e contratos para futuras integrações.
