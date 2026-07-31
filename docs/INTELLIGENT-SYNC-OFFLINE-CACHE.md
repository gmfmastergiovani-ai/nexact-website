# Sincronização Inteligente e Cache Offline

## Visão geral

A infraestrutura é independente de plataforma e composta por `ConnectivityMonitor`, `EncryptedCache`, `EncryptedSyncStore`, `PlatformSyncTransport` e `IntelligentSyncEngine`. NexactCAD Desktop/Mobile e aplicações web podem trocar apenas os adaptadores de armazenamento e chave, mantendo o mesmo protocolo.

## Cache

O cache usa AES-256-GCM com IV aleatório por gravação. A chave é derivada de um segredo fornecido pelo adaptador da plataforma; em desktop/mobile esse segredo deve vir do cofre do sistema operacional, nunca do código ou armazenamento local. A autenticação do GCM detecta qualquer corrupção. Entradas temporárias têm TTL e são eliminadas automaticamente.

Podem ser armazenados sessão, perfil, licença assinada, dispositivo, preferências, Feature Flags e configuração remota. O consumidor define TTL por categoria; tokens e dados pessoais não permanecem em texto puro.

## Fluxo incremental

1. Alterações locais recebem `clientMutationId`, `baseVersion` e entram na fila criptografada.
2. O engine envia a fila em lotes idempotentes para `POST /api/v1/sync`.
3. O servidor aplica controle otimista de versão e registra `SyncRecordChanged`.
4. O cliente consulta `GET /api/v1/sync` com o último cursor e recebe apenas registros posteriores.
5. O novo cursor só é persistido depois de o lote entrar no cache.

Há sincronização manual por `sync()`, automática por `start()`, e após reconexão por `setConnectivity("online")`. Execuções concorrentes são consolidadas em uma única Promise.

## Recuperação

Após reconexão, a ordem é: renovar sessão NEXACT ID, revalidar licença, atualizar configuração remota/Feature Flags, atualizar dispositivo, sincronizar pendências/incrementos e limpar dados obsoletos. Falhas mantêm a fila e expõem estado `error`, sem bloquear a interface.

## Conflitos

A estratégia padrão compara versão e `updatedAt`, com servidor vencendo empates. Coleções críticas podem registrar um resolvedor próprio; `serverAuthorityResolver` é recomendado para licença, identidade, permissões e configuração crítica. Nenhuma alteração conflitante é descartada antes da decisão explícita do resolvedor.

## UX

`SyncStatusIndicator` mostra discretamente conexão, última sincronização, operação em andamento e pendências. O botão manual aparece apenas quando necessário. Aplicações consumidoras publicam mudanças por `nexact:sync-state` e respondem a `nexact:sync-request`.
