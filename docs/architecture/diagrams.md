# Diagramas de serviços e fluxos

## Contêineres

```mermaid
flowchart TB
    Edge["Edge: CDN, WAF e Gateway"]
    API["Platform API\nmonólito modular stateless"]
    Admin["NEXACT Admin SPA"]
    Worker["Workers assíncronos"]
    DB[("PostgreSQL")]
    Cache[("Cache distribuído")]
    Bus[("Fila / event bus")]
    Blob[("Object storage")]
    Obs["Logs, métricas e tracing"]
    Edge --> API
    Edge --> Admin
    API --> DB
    API --> Cache
    API --> Bus
    API --> Blob
    Bus --> Worker
    API --> Obs
    Worker --> Obs
```

## Login e renovação

```mermaid
sequenceDiagram
    participant C as Cliente
    participant G as Gateway
    participant A as Authentication
    participant U as User/Device
    participant D as Dados
    C->>G: POST /v1/auth/login + request-id
    G->>A: requisição limitada e normalizada
    A->>D: valida credencial e bloqueio
    A->>U: valida usuário e dispositivo
    A->>D: grava sessão + hash do refresh token
    A-->>C: access token curto + refresh token rotativo
    C->>A: POST /v1/auth/refresh
    A->>D: consumo atômico e rotação
    A-->>C: novo par de tokens
```

## Publicação e atualização

```mermaid
sequenceDiagram
    participant O as Operador
    participant UC as Update Center
    participant DC as Distribution
    participant FS as File Service
    participant A as Audit
    O->>UC: cria release em rascunho
    UC->>DC: solicita vínculo de artefato
    DC->>FS: valida arquivo, hash e assinatura
    FS-->>DC: artefato pronto
    DC-->>UC: distribution.artifact.ready.v1
    O->>UC: publica release e rollout
    UC-->>DC: update.release.published.v1
    UC-->>A: ação e estado auditáveis
```
