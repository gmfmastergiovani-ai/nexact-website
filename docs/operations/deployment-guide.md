# Guia de implantação

Este é o contrato de implantação da NEX-PLAT-02. Existe uma imagem provider-neutral e CI, mas nenhum ambiente remoto foi provisionado.

## Artefato atual

`Dockerfile` produz uma imagem não-root baseada em Node.js 24. `compose.yaml` sobe API e PostgreSQL para desenvolvimento; a senha nele é exclusivamente local. Em ambiente real, injete todos os segredos por secrets manager e execute `node dist/database/migrate.js` como job único antes de promover a API.

## Pré-requisitos

1. Conta/projeto isolado por ambiente e IAM de privilégio mínimo.
2. DNS, certificados, secrets manager/KMS, registry e observabilidade.
3. PostgreSQL, object storage, cache e fila com backup/políticas definidos.
4. Domínios e origins allowlisted; nenhuma credencial de produção em arquivos locais.

## Processo

1. Gerar infraestrutura por código e revisar plano.
2. Criar segredos por canal seguro e registrar rotação, nunca valor.
3. Aplicar migrações compatíveis, verificar checksum e confirmar `/v1/health/startup`; readiness rejeita schema atrasado.
4. Promover imagem assinada já testada em Staging.
5. Executar readiness, smoke de health/auth e consultas essenciais.
6. Observar SLO/error budget no período de estabilização.
7. Registrar versão, operador, mudanças e resultado no changelog/auditoria.

## Rollback

Reverter tráfego para a imagem anterior e desativar flag problemática. Migrações seguem expand/contract; rollback destrutivo não é automático. Se houve escrita em formato novo, executar compensação validada antes da reversão. Comunicar impacto e preservar evidências.

## Checklist de go-live

- restore de backup testado;
- rotação e expiração de segredos verificadas;
- alertas e runbooks com owners;
- testes de carga e segurança aprovados;
- política de retenção/privacidade aprovada;
- rollback ensaiado;
- status page e comunicação preparadas.
