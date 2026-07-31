# Manual técnico da plataforma

## Para orientar uma mudança

1. Encontre o módulo proprietário no catálogo de serviços.
2. Confirme se a operação já cabe no padrão REST/eventos.
3. Verifique dados, classificação e autorização necessários.
4. Defina telemetria, auditoria, idempotência e comportamento em falha.
5. Registre ADR se a decisão for transversal ou difícil de reverter.

## Invariantes

- produto cliente nunca acessa banco ou segredo da plataforma;
- módulo não escreve dados de outro módulo;
- autorização ocorre no backend e nega por padrão;
- evento e operação crítica são idempotentes;
- migração é compatível durante rollout;
- logs não armazenam credenciais/dados desnecessários;
- produção usa artefato imutável promovido e dados reais controlados;
- toda ação administrativa sensível é auditada.

## Glossário

| Termo | Significado |
|---|---|
| Produto | aplicativo/serviço comercial NEXACT |
| Módulo | fronteira coesa de domínio dentro da plataforma |
| Serviço compartilhado | capacidade exposta por contrato a vários módulos/produtos |
| Entitlement | direito efetivo derivado de licença, produto, plano e contexto |
| Sessão | vínculo revogável entre usuário, token family e opcionalmente dispositivo |
| Release | versão publicável com canal, artefato, hash, assinatura e notas |
| Ambiente | isolamento completo de configuração, dados e credenciais |
| PMC | mecanismo oficial de planejamento e controle do backlog |

## Fontes de verdade

- decisões: ADRs;
- endpoints/schemas públicos: OpenAPI;
- dados lógicos: DBML + migrações a partir da NEX-PLAT-02;
- prioridade/status: roadmap e backlog PMC sincronizados;
- operação: guias e runbooks;
- conclusão de sprint: changelog e matriz de rastreabilidade.

