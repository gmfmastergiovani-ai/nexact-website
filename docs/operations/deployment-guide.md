# Guia de implantação

Este é o contrato de implantação para NEX-PLAT-02; não há ambiente provisionado no NEX-PLAT-01.

## Pré-requisitos

1. Conta/projeto isolado por ambiente e IAM de privilégio mínimo.
2. DNS, certificados, secrets manager/KMS, registry e observabilidade.
3. PostgreSQL, object storage, cache e fila com backup/políticas definidos.
4. Domínios e origins allowlisted; nenhuma credencial de produção em arquivos locais.

## Processo

1. Gerar infraestrutura por código e revisar plano.
2. Criar segredos por canal seguro e registrar rotação, nunca valor.
3. Aplicar migrações compatíveis e verificar checksum.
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

