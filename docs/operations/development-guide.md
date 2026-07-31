# Guia de desenvolvimento

## Estrutura alvo da NEX-PLAT-02

Cada módulo contém `domain`, `application`, `infrastructure` e `interface`, além de testes. Controllers validam transporte e chamam casos de uso; não contêm regra de negócio. Repositories são portas do domínio e adaptadores de persistência ficam na infraestrutura.

## Fluxo

1. Vincular mudança a um item NEX-PLAT e identificar o módulo dono.
2. Atualizar contrato/ADR quando houver decisão pública ou incompatível.
3. Implementar com testes unitários, integração e contrato proporcionais ao risco.
4. Validar migração, segurança, telemetria e documentação.
5. Abrir revisão pequena; promover o mesmo artefato entre ambientes.

## Definition of Done

- fronteira modular respeitada e autorização no backend;
- entradas validadas e erros no padrão;
- logs sem dados sensíveis, métricas/traces relevantes;
- testes e contrato OpenAPI atualizados;
- migração forward-compatible e rollback definido;
- documentação, roadmap/backlog e changelog sincronizados;
- threat model revisado quando superfície de ataque mudar.

## Decisões

Crie ADR para escolha difícil de reverter, transversal ou que afete contratos. ADR aceito não é reescrito para esconder mudança: uma nova ADR substitui a anterior.

