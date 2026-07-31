# Arquitetura geral

## Visão

A Plataforma NEXACT é um **modular monolith orientado a domínios**, exposto por um API Gateway lógico e preparado para extração gradual de serviços. Esta escolha reduz a complexidade operacional inicial sem sacrificar fronteiras, escalabilidade horizontal ou evolução para microsserviços. Toda instância de aplicação é stateless; estado durável reside em serviços de dados externos.

O sistema é multi-produto desde o primeiro contrato. `product_id` e, quando aplicável, `tenant_id`/`workspace_id` fazem parte do contexto de autorização, telemetria e auditoria. NexactCAD é o primeiro consumidor, não o proprietário da plataforma.

## Contexto

```mermaid
flowchart LR
    Clients["Apps NEXACT\nDesktop, web e mobile"] --> Edge["CDN / WAF / API Gateway"]
    Admin["NEXACT Admin"] --> Edge
    Partners["Parceiros e APIs públicas"] --> Edge
    Edge --> Platform["Plataforma modular NEXACT"]
    Platform --> Data["PostgreSQL / cache / object storage"]
    Platform --> Async["Fila e event bus"]
    Platform --> Providers["E-mail, pagamentos, IA e observabilidade"]
```

## Camadas

1. **Edge:** TLS, WAF, rate limiting, roteamento e correlação.
2. **Interface:** REST versionado; adaptadores futuros para GraphQL e WebSockets.
3. **Aplicação:** casos de uso, autorização e transações por módulo.
4. **Domínio:** entidades, invariantes, políticas e eventos, sem dependências de framework.
5. **Infraestrutura:** persistência, filas, cache, arquivos, notificações e fornecedores externos.

## Regras de dependência

- Um módulo não importa repositórios, entidades persistentes ou tabelas de outro módulo.
- Comunicação síncrona ocorre por interfaces públicas de aplicação; comunicação assíncrona por eventos versionados.
- Escrita pertence a um único módulo. Outros módulos consomem API, evento ou projeção de leitura.
- Contratos públicos são compatíveis dentro da versão principal; mudanças incompatíveis exigem nova versão e janela de depreciação.
- Falhas de integrações assíncronas usam outbox, consumo idempotente, retry com backoff e dead-letter queue.
- Não há transação distribuída: fluxos entre módulos usam saga e compensação explícita.

## Unidades implantáveis iniciais

| Unidade | Responsabilidade | Evolução possível |
|---|---|---|
| Platform API | ID, usuários, licenças, dispositivos, conteúdo e operações | Extrair por domínio quando escala/equipe justificar |
| Admin Web | UI administrativa, sem autorização apenas no cliente | Escala independente via CDN |
| Workers | Eventos, notificações, arquivos, analytics e IA | Pools separados por carga |
| Scheduler | Tarefas temporizadas e manutenção | Orquestrador gerenciado |

## Metas de qualidade iniciais

| Atributo | Meta de arquitetura |
|---|---|
| Disponibilidade | 99,9% mensal para autenticação e licenciamento após produção |
| Desempenho | p95 < 300 ms para leitura simples na região primária, excluindo terceiros |
| Recuperação | RPO <= 15 min e RTO <= 4 h; revisar por criticidade antes do go-live |
| Escala | Horizontal, sem afinidade de sessão; cache e filas externos |
| Segurança | privilégio mínimo, segregação de ambientes, secrets manager e auditoria imutável |
| Manutenção | módulos testáveis isoladamente; contratos e migrações em CI |

## Evolução em dez anos

1. **Fundação:** monólito modular, PostgreSQL, cache, object storage e fila gerenciada.
2. **Crescimento:** réplicas de leitura, particionamento de dados volumosos, CDN e workers dedicados.
3. **Escala organizacional:** extração seletiva de Identity, Distribution, Notifications e AI, preservando contratos.
4. **Plataforma externa:** developer portal, chaves de API/OAuth, webhooks e marketplace.
5. **Globalização:** regiões adicionais, residência de dados, catálogo localizado e disaster recovery regional.

Extração para microsserviço só ocorre mediante evidência: necessidade de escala independente, isolamento de risco, ritmo de entrega ou requisito regulatório. Tamanho do código, sozinho, não é justificativa.

