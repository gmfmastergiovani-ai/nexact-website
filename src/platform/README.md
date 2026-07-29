# Infraestrutura Central da Plataforma NEXACT

Esta pasta concentra contratos compartilhados da Plataforma NEXACT para a Fase P01.

Ela não substitui `src/server`, `src/app` ou `src/components`. Seu papel é centralizar conceitos globais que serão reutilizados por backend, APIs, NEXACT Admin, NEXACT ID, licenciamento, dispositivos, downloads, atualizações, feedback e produtos futuros.

## Responsabilidades

- Configuração central da plataforma.
- Manifesto de módulos.
- Limites arquiteturais entre site institucional, plataforma, backend e administração.
- Tratamento padronizado de erros.
- Contratos de logs e auditoria.
- Tipagens compartilhadas.
- Utilitários seguros e sem efeito colateral.

## Regra de preservação

Nenhum arquivo desta pasta deve alterar a experiência pública por si só.

As páginas institucionais permanecem em `src/app`, componentes visuais permanecem em `src/components`, e implementações backend continuam em `src/server`.
