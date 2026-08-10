# Arquitetura de segurança e privacidade

## Modelo

Zero trust entre edge, aplicações, workers e operadores. Cada requisição é autenticada, autorizada no backend, limitada, correlacionada e, quando relevante, auditada. O desenho considera OWASP ASVS/API Security Top 10 como baseline; o nível exato de conformidade será definido antes do go-live.

## Identidade e sessão

- Senhas: Argon2id preferencialmente, parâmetros calibrados no ambiente e pepper em secrets manager; nunca criptografia reversível.
- Access token: JWT assimétrico, `iss`, `aud`, `sub`, `iat`, `exp`, `jti`; vida curta e chave identificada por `kid`.
- Refresh token: alta entropia, opaco, armazenado como hash, rotativo a cada uso e com detecção de reuse por família.
- Revogação: sessão/dispositivo/usuário; access tokens curtos limitam a janela, e operações críticas consultam estado vigente.
- Chaves: rotação sobreposta via JWKS; private keys nunca ficam no repositório ou na imagem.
- MFA: contratos para TOTP/WebAuthn e recovery codes hashed; exigência progressiva para administradores e ações críticas.
- Recuperação/verificação: token single-use, hash no banco, expiração curta, resposta anti-enumeração e auditoria.

## Autorização

RBAC granular com atributos de contexto (produto, ambiente, propriedade, criticidade). A decisão recebe sujeito, permissão, recurso e contexto. Negação é padrão. Papéis iniciais do Admin são composições de permissões, não condicionais hardcoded.

Exemplos: `users.read`, `users.suspend`, `licenses.revoke`, `updates.release.publish`, `audit.read`, `settings.production.write`. Alterações críticas exigem autenticação recente, justificativa, confirmação reforçada e, futuramente, MFA/dupla aprovação conforme risco.

## Proteções

Na baseline executável, login usa rate limit global no gateway e bloqueio distribuído por HMAC do identificador normalizado. Contas inexistentes percorrem Argon2id equivalente para reduzir enumeração temporal. Os parâmetros são configuráveis por ambiente; calibragem e controles multidimensionais por IP/dispositivo continuam gate de go-live.

- TLS moderno em trânsito e criptografia gerenciada em repouso.
- WAF, quotas, rate limiting e detecção de credential stuffing; CAPTCHA só como controle adaptativo.
- Validação allowlist, queries parametrizadas, encoding de saída, CSP e CSRF em autenticação baseada em cookie.
- CORS por allowlist de origem; nenhum wildcard com credenciais.
- Upload em quarentena, limite de tamanho, MIME real, scan e nome gerado.
- Egress allowlist para workers sensíveis e timeouts/circuit breakers para terceiros.
- Dependências com lockfile, SBOM, scan de vulnerabilidade e assinatura de artefatos.

## Classificação e privacidade

| Classe | Exemplos | Regra |
|---|---|---|
| Pública | release notes, hashes públicos | pode usar CDN |
| Interna | métricas agregadas, configuração não sensível | acesso autenticado por função |
| Confidencial | perfil, dispositivo, feedback vinculado | mínimo necessário, criptografia e auditoria |
| Restrita | credencial, token, chave, recovery code | secrets manager/hash; jamais logar |

Aplicam-se minimização, finalidade, retenção, transparência e direitos de acesso/correção/exportação/anonimização/exclusão. Requisitos LGPD e de outras jurisdições devem passar por validação jurídica; este documento não define aconselhamento legal.

## Auditoria e logging seguro

Auditoria é append-only, inclui ator, ação, alvo, resultado, motivo, correlação e mudanças redigidas. Dados antes/depois nunca incluem senha, token, segredo ou conteúdo desnecessário. Logs técnicos usam allowlist de campos e redaction central. Alertar para acesso negado anômalo, reuse de refresh token, escalada de privilégio, mudança em produção e alteração da trilha.

## Threat model resumido

| Ameaça | Controles essenciais |
|---|---|
| Roubo/replay de token | TLS, token curto, rotação, reuse detection, revogação |
| Credential stuffing | rate limit multidimensional, bloqueio progressivo, MFA adaptativo |
| Escalada administrativa | backend authorization, least privilege, recent auth, auditoria |
| Supply chain | lockfile, provenance, SBOM, scans, assinatura |
| Exfiltração por logs | schema allowlist, redaction, acesso e retenção |
| Artefato adulterado | SHA-256, assinatura digital, storage imutável e verificação no cliente |
| Abuso de IA | políticas, isolamento de ferramentas, quotas, filtros e auditoria |

Threat modeling detalhado (DFD + STRIDE) é gate obrigatório de cada módulo antes da implementação externa.
