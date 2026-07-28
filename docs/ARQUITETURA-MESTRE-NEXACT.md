# Documento Mestre de Arquitetura da Plataforma NEXACT

**Status:** referência arquitetural inicial  
**Versão:** 1.0  
**Data:** 2 de julho de 2026  
**Classificação:** documento vivo e fonte de verdade do produto  
**Domínio previsto:** `nexact.com.br`

---

## 1. Propósito e visão geral da plataforma

A Plataforma NEXACT será a base do ecossistema digital da marca: presença institucional, aquisição de clientes, catálogo de produtos, conteúdo, relacionamento com testadores beta e, progressivamente, operação SaaS. A solução deve nascer rápida e simples de operar, mas com limites de domínio que permitam evoluir para autenticação, licenciamento, downloads, atualizações, suporte e cobrança sem reescrita estrutural.

O produto inicial será um **monólito modular full-stack em Next.js**, implantado na Vercel, com PostgreSQL gerenciado e Cloudflare na borda. Essa abordagem reduz complexidade operacional no início e preserva a possibilidade de extrair serviços quando métricas reais justificarem.

### Princípios arquiteturais

1. Segurança e privacidade desde a concepção.
2. Experiência rápida, acessível e responsiva.
3. Domínios de negócio isolados e baixo acoplamento.
4. Backend como autoridade para permissões, licenças e operações críticas.
5. Conteúdo e conversão mensuráveis.
6. Automação, observabilidade e recuperação verificável.
7. Evolução guiada por métricas, evitando complexidade prematura.

### Objetivos não funcionais iniciais

| Dimensão            | Meta inicial                                                       |
| ------------------- | ------------------------------------------------------------------ |
| Disponibilidade     | 99,9% mensal para fluxos autenticados, após lançamento SaaS        |
| Performance pública | Core Web Vitals em faixa “boa” no percentil 75                     |
| Segurança           | OWASP ASVS nível 2 como referência; OWASP Top 10 mitigado          |
| Acessibilidade      | WCAG 2.2 nível AA                                                  |
| Recuperação         | RPO de até 24 h no MVP; 1 h para dados comerciais/licenças maduros |
| Manutenibilidade    | módulos tipados, testados e com contratos explícitos               |
| Escala              | stateless no app; dados e arquivos em serviços gerenciados         |

## 2. Fundamentos da marca e estratégia

### 2.1 Missão

Transformar processos complexos em soluções digitais simples, seguras e precisas, ajudando pessoas e organizações a executar melhor, reduzir falhas e obter resultados mensuráveis.

### 2.2 Visão

Ser reconhecida como uma plataforma brasileira de referência em software inteligente para produtividade, inspeções, engenharia e controle operacional, com produtos confiáveis que crescem junto com os clientes.

### 2.3 Proposta de valor

A NEXACT converte rotinas dispersas, controles manuais e dados pouco acionáveis em fluxos digitais organizados, auditáveis e fáceis de usar. Entrega tecnologia aplicada ao trabalho real: menos retrabalho, mais visibilidade e decisões melhores.

### 2.4 Público-alvo

| Segmento                                 | Necessidade principal                   | Decisor típico                               |
| ---------------------------------------- | --------------------------------------- | -------------------------------------------- |
| Pequenas e médias empresas               | digitalizar rotinas sem projetos longos | proprietário, gestor de operações            |
| Engenharia, construção e manutenção      | inspeções, evidências e rastreabilidade | engenheiro, coordenador, responsável técnico |
| Operações e qualidade                    | padronização, checklists e indicadores  | gerente operacional ou de qualidade          |
| Consultorias e prestadores               | escala e consistência na entrega        | sócio, coordenador de projetos               |
| Profissionais e equipes de produtividade | organização e automação                 | usuário final, líder de equipe               |
| Empresas maiores                         | integração, governança e segurança      | TI, compras, segurança e área de negócio     |

### 2.5 Principais dores

- Processos em papel, planilhas isoladas e aplicativos desconectados.
- Falta de rastreabilidade, evidências e histórico confiável.
- Erros manuais, retrabalho e execução inconsistente.
- Baixa visibilidade sobre prazos, responsáveis e indicadores.
- Ferramentas genéricas, complexas ou caras para a realidade da equipe.
- Dificuldade de adoção em campo e em dispositivos móveis.
- Receio quanto à segurança, continuidade e suporte do fornecedor.

### 2.6 Soluções oferecidas

- Aplicativos especializados em organização, inspeção e gestão operacional.
- Checklists e fluxos configuráveis com validações e evidências.
- Painéis e relatórios para acompanhamento e tomada de decisão.
- Automação de tarefas, notificações e integrações.
- Produtos digitais com licenciamento, atualizações e suporte centralizados.
- Desenvolvimento de soluções sob medida quando houver aderência estratégica.

### 2.7 Diferenciais competitivos

- Foco em problemas operacionais concretos e retorno observável.
- Simplicidade de uso sem sacrificar controle e rastreabilidade.
- Segurança incorporada à arquitetura, não adicionada ao final.
- Produtos modulares, evolutivos e integráveis.
- Proximidade com usuários por meio do programa beta estruturado.
- Comunicação transparente sobre recursos, limites, planos e evolução.

### 2.8 Tom de comunicação

**Direto, seguro, claro e humano.** A marca deve demonstrar domínio técnico sem jargão desnecessário; falar de resultados antes de funcionalidades; evitar promessas absolutas; usar evidências, números e exemplos. Verbos preferidos: organizar, simplificar, proteger, conectar, acompanhar, automatizar e evoluir.

## 3. Arquitetura geral

### 3.1 Estilo arquitetural

O sistema começa como monólito modular, com três superfícies na mesma base tecnológica:

- **Web pública:** páginas institucionais, produtos, aplicativos, blog e aquisição.
- **Aplicação autenticada:** área do cliente e administração, separadas por autorização.
- **Backend for Frontend:** Server Actions/Route Handlers e serviços de domínio; nenhum acesso privilegiado parte do navegador.

Os módulos compartilham infraestrutura, mas não regras internas. Integrações ocorrem por contratos de serviço e eventos de aplicação. Filas e workers devem ser introduzidos para tarefas demoradas, retentáveis ou assíncronas, como e-mail, processamento de arquivos, emissão de licenças e webhooks.

### 3.2 Stack recomendada

| Camada          | Escolha                               | Papel                                    |
| --------------- | ------------------------------------- | ---------------------------------------- |
| Framework       | Next.js estável, App Router           | SSR/SSG, aplicações e endpoints          |
| Interface       | React, TypeScript, Tailwind CSS       | UI tipada e responsiva                   |
| Movimento       | Framer Motion                         | animações pontuais e acessíveis          |
| Dados           | PostgreSQL gerenciado + Prisma        | persistência relacional e migrações      |
| Identidade      | Auth.js                               | sessão, provedores e integração de login |
| Validação       | Zod + React Hook Form                 | contratos e formulários                  |
| E-mail          | Resend ou equivalente                 | transacionais e notificações             |
| Arquivos        | storage S3-compatível                 | downloads, anexos e mídias               |
| Borda           | Cloudflare                            | DNS, WAF, proteção e cache compatível    |
| Aplicação       | Vercel                                | build, preview e produção                |
| Observabilidade | OpenTelemetry + serviço de erros/logs | correlação, alertas e diagnóstico        |
| Analytics       | solução consent-aware                 | produto, aquisição e conversão           |

As versões serão fixadas apenas no início da implementação, após validação de compatibilidade. Dependências críticas devem usar versões suportadas e política explícita de atualização.

### 3.3 Diagrama textual

```text
[Visitante / Cliente / Administrador / Aplicativo licenciado]
                              |
                  [Cloudflare: DNS, WAF, rate limit]
                              |
                    [Vercel / Next.js Platform]
                  /              |               \
        [Web pública]     [Área autenticada]    [API/BFF]
                  \              |               /
                    [Serviços de aplicação]
          /          |          |          |          \
   [Conteúdo] [Produtos] [Feedback] [Identidade] [Licenças]
          \          |          |          |          /
                       [Prisma ORM]
                            |
                 [PostgreSQL gerenciado]
                            |
       +--------------------+---------------------+
       |                    |                     |
[Storage privado]   [E-mail transacional]  [Fila/worker futuro]
       |                                          |
[Downloads assinados]                    [Webhooks e tarefas]

Telemetria transversal: logs, erros, traces, métricas e auditoria
```

### 3.4 Limites de responsabilidade

- Cloudflare protege e otimiza a borda, mas não substitui autorização na aplicação.
- Next.js compõe interface e orquestra casos de uso; regras de negócio ficam nos módulos de domínio.
- PostgreSQL é a fonte de verdade transacional.
- Storage mantém binários; o banco guarda metadados, permissões e integridade.
- O provedor de identidade autentica; a aplicação continua responsável por autorização.
- Analytics não deve receber segredos, conteúdo sensível nem dados pessoais desnecessários.

## 4. Módulos principais do sistema

| Módulo             | Responsabilidades                                                         |
| ------------------ | ------------------------------------------------------------------------- |
| Institucional      | marca, páginas, navegação, CTAs e informações legais                      |
| Produtos           | catálogo, status, versões, planos, recursos e compatibilidade             |
| Conteúdo           | artigos, autores, categorias, SEO e publicação                            |
| Leads/CRM          | captação, consentimento, origem, qualificação e encaminhamento            |
| Contato            | mensagens comerciais, antispam, SLA e histórico                           |
| Feedback beta      | submissões, triagem, votação futura, respostas e roadmap público seletivo |
| Identidade         | usuários, contas, sessões, MFA e recuperação                              |
| Organizações       | empresas, membros, convites e contexto multi-tenant                       |
| Clientes           | painel, produtos, downloads, suporte e preferências                       |
| Licenciamento      | direitos de uso, ativações, dispositivos, validação e revogação           |
| Releases/downloads | versões, canais, artefatos, hashes e distribuição autorizada              |
| Suporte            | solicitações, conversas, anexos, prioridade e status                      |
| Administração      | gestão, moderação, configuração e operação interna                        |
| Auditoria          | eventos imutáveis de segurança e mudanças críticas                        |
| Notificações       | e-mail e, futuramente, canais in-app/push                                 |
| Analytics          | eventos de produto e funil com governança de privacidade                  |

## 5. Arquitetura de informação e páginas

### 5.1 Páginas públicas recomendadas

```text
/
├── /produtos
│   └── /produtos/[slug]
├── /solucoes/[segmento-ou-caso-de-uso]
├── /beta
│   ├── /beta/feedback
│   └── /beta/status (futuro)
├── /blog
│   ├── /blog/[slug]
│   ├── /blog/categoria/[slug]
│   └── /blog/autor/[slug]
├── /sobre
├── /contato
├── /suporte
├── /status (serviço independente quando necessário)
├── /login
└── /legal
    ├── /privacidade
    ├── /termos
    ├── /cookies
    └── /licenca
```

A página inicial deve levar o visitante de problema a valor, prova, produtos e ação. Cada página terá um objetivo primário, CTA mensurável, metadados próprios e conteúdo útil mesmo sem JavaScript sempre que viável.

### 5.2 Área administrativa

```text
/admin
├── visão geral operacional
├── produtos, planos, releases e downloads
├── usuários, organizações, convites e perfis
├── licenças, ativações e revogações
├── feedbacks, comentários e moderação
├── leads, contatos e exportações controladas
├── artigos, autores, categorias e mídia
├── suporte e SLA
├── templates e histórico de notificações
├── configurações e feature flags
└── auditoria e eventos de segurança
```

Requisitos: autorização no servidor em cada ação, MFA obrigatório para perfis privilegiados, confirmação reforçada para ações destrutivas, paginação e filtros, trilha de auditoria, mascaramento de dados e exportações com justificativa/registro.

### 5.3 Área do cliente

```text
/app
├── início
├── meus produtos
├── downloads e atualizações
├── licenças e dispositivos
├── feedback beta
├── suporte
├── notificações
├── organização e membros
├── perfil e segurança
└── privacidade e consentimentos
```

O contexto de organização deve estar explícito. Consultas sempre filtram o tenant no servidor; esconder elementos na interface não constitui autorização.

## 6. Estratégias de experiência e crescimento

### 6.1 Centro de feedback beta

O fluxo deve permitir envio autenticado e, se desejado, envio público limitado. Categorias: bug, sugestão, usabilidade, desempenho, elogio e outro. Campos: produto/versão/plataforma, título, descrição estruturada, passos para reproduzir, resultado esperado/obtido, severidade percebida e anexos.

Estados internos: recebido, triagem, precisa de informação, aceito, planejado, em desenvolvimento, resolvido, não planejado e duplicado. O remetente acompanha o status e recebe atualizações. Dados pessoais, logs e capturas exigem aviso específico. Anexos passam por limite de tipo/tamanho, verificação de conteúdo, storage privado e URLs temporárias.

Uma visão pública futura pode expor itens aprovados, sem revelar vulnerabilidades ou dados de clientes. Relatos de segurança devem seguir canal privado separado e nunca votação pública. Métricas: tempo até triagem, taxa de resposta, recorrência, distribuição por produto/versão e itens convertidos em melhoria.

### 6.2 Página de produtos

Deve permitir descoberta e comparação sem virar uma lista técnica. Cada card comunica problema, público, resultado, plataformas, estágio (beta/disponível/em breve) e CTA. Filtros só entram quando o catálogo justificar. Produtos descontinuados mantêm página com política de suporte e alternativa, preservando confiança e SEO.

### 6.3 Página individual de aplicativo

Estrutura sugerida: promessa principal; problema e resultado; demonstração; benefícios; recursos; casos de uso; compatibilidade e requisitos; segurança e privacidade; planos ou acesso beta; depoimentos/cases; FAQ; changelog e suporte; CTA. Dados estruturados devem refletir apenas conteúdo visível e verdadeiro. Downloads exigem origem oficial, versão, data, plataforma, tamanho, hash e assinatura quando aplicável.

### 6.4 Blog e SEO editorial

Criar pilares alinhados às soluções: produtividade, checklists, inspeções, engenharia, qualidade, automação e segurança operacional. Usar clusters que liguem guias abrangentes a artigos específicos e páginas de produto. Cada conteúdo terá intenção de busca, autor/revisor, data de revisão, fontes, CTA contextual e política de atualização.

O fluxo editorial separa rascunho, revisão, agendamento, publicação e arquivamento. Slugs estáveis; mudanças usam redirecionamento permanente. Conteúdo não deve ser produzido apenas para volume: priorizar experiência própria, exemplos e utilidade.

### 6.5 Captação de leads

- CTAs por intenção: demonstração, beta, contato, newsletter e aviso de lançamento.
- Formulários curtos com enriquecimento progressivo, não coleta excessiva.
- Registro de origem/UTM, página de entrada, consentimento e versão do aviso.
- Double opt-in para comunicações recorrentes quando apropriado.
- Lead scoring inicial simples e auditável, baseado em fit e intenção.
- Integração futura com CRM via fila/webhook idempotente.
- Métricas: conversão por página/canal, lead qualificado, tempo de resposta e oportunidade.

### 6.6 Contato comercial

Separar contato geral, vendas, suporte e segurança. O formulário comercial coleta apenas dados necessários, expectativa e contexto. Após validação e antispam, gera protocolo, notifica a equipe e confirma recebimento sem prometer prazo irreal. Definir ownership, SLA e escalonamento. Nunca enviar conteúdo completo sensível a canais inseguros; o painel é a fonte de verdade.

## 7. Dados e modelo conceitual

### 7.1 Princípios de dados

- UUID/identificador não sequencial para entidades expostas externamente.
- Datas em UTC; localização somente na apresentação.
- Separação entre dados operacionais, auditoria e analytics.
- Exclusão lógica apenas quando houver necessidade de histórico; caso contrário, exclusão real conforme retenção.
- Classificação: público, interno, confidencial e restrito.
- Multi-tenancy por `organization_id`, com filtros obrigatórios e testes de isolamento.
- Migrações versionadas, revisadas e compatíveis com rollback operacional.

### 7.2 Entidades principais previstas

| Domínio      | Entidades conceituais                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------- |
| Identidade   | User, Account, Session, VerificationToken, Authenticator, RecoveryCode                            |
| Organizações | Organization, Membership, Invitation, Role, Permission                                            |
| Produtos     | Product, ProductFeature, Plan, Price, Platform, ProductMedia                                      |
| Releases     | Release, ReleaseArtifact, ReleaseChannel, DownloadGrant, DownloadEvent                            |
| Licenças     | License, Entitlement, Activation, Device, LicenseValidation, Revocation                           |
| Beta         | BetaProgram, BetaEnrollment, Feedback, FeedbackComment, FeedbackAttachment, FeedbackStatusHistory |
| Conteúdo     | Article, AuthorProfile, Category, Tag, MediaAsset, Revision, Redirect                             |
| Comercial    | Lead, LeadConsent, ContactRequest, LeadActivity, CampaignAttribution                              |
| Suporte      | SupportTicket, TicketMessage, TicketAttachment, ServiceLevelEvent                                 |
| Comunicação  | Notification, EmailTemplate, DeliveryAttempt, Preference                                          |
| Governança   | AuditEvent, SecurityEvent, DataExport, ConsentRecord, RetentionJob                                |

### 7.3 Relações críticas

- Usuários participam de organizações por Membership; nunca recebem um único papel global como substituto de contexto.
- Licenças pertencem a uma organização ou usuário e concedem Entitlements para produtos/recursos.
- Ativações ligam licença a dispositivo pseudonimizado, sujeitas a limite e revogação.
- Releases possuem artefatos por plataforma/canal; DownloadGrant autoriza acesso temporário.
- Feedback pertence a programa/produto e registra histórico de status, comentários e anexos.
- ConsentRecord preserva finalidade, texto/versão, momento e origem do consentimento.
- AuditEvent referencia ator, organização, ação, alvo, resultado e metadados minimizados.

## 8. Identidade, autenticação e autorização

### 8.1 Autenticação

Auth.js gerenciará sessões e provedores. Começar com e-mail verificado e, conforme o público, login social confiável. Para empresas, prever OIDC/SAML em fase posterior. Usar cookies `HttpOnly`, `Secure` e política `SameSite` adequada; rotação e expiração de sessão; invalidação após troca de credenciais ou evento de risco.

MFA deve ser obrigatório para administradores e recomendado aos clientes, preferencialmente passkeys/WebAuthn ou TOTP, com códigos de recuperação protegidos. Recuperação de conta terá tokens únicos, curtos, com hash no banco, rate limit e notificação. Evitar enumeração de usuários nas respostas.

### 8.2 Autorização

Adotar RBAC com escopo de organização e verificações contextuais (ABAC) para propriedade, estado do recurso e entitlement. A decisão ocorre no servidor, próxima ao caso de uso. Política padrão: negar. Consultas devem aplicar escopo antes de retornar dados.

### 8.3 Perfis previstos

| Perfil                | Escopo e capacidade                               |
| --------------------- | ------------------------------------------------- |
| Visitante             | conteúdo público e formulários limitados          |
| Lead/testador         | inscrição beta e acompanhamento permitido         |
| Cliente               | recursos próprios e licenças individuais          |
| Membro da organização | recursos concedidos pelo tenant                   |
| Gestor da organização | membros, produtos e licenças do próprio tenant    |
| Suporte               | tickets e dados estritamente necessários          |
| Editor                | conteúdo editorial, sem acesso comercial/licenças |
| Gestor de produto     | produtos, releases e feedbacks autorizados        |
| Administrador         | operação ampla com controles reforçados           |
| Superadministrador    | uso excepcional, just-in-time e auditado          |
| Conta de serviço      | escopo mínimo, rotação e sem login interativo     |

Permissões devem ser granulares (`recurso:ação`) e não depender de nomes de cargos codificados na interface.

## 9. Segurança e proteção do ecossistema

### 9.1 Estratégia de segurança

- Modelagem de ameaças por fluxo crítico e revisão antes de cada marco.
- Validação de entrada e saída; schemas compartilhados como contrato, não como única defesa.
- Proteção contra CSRF onde aplicável, XSS por encoding e política de conteúdo, SSRF por allowlists e acesso seguro a URLs.
- Queries parametrizadas via ORM e revisão de SQL bruto.
- WAF e rate limit em camadas por IP, identidade, organização, ação e risco.
- Cabeçalhos: CSP progressiva com nonce/hash, HSTS, `nosniff`, Referrer-Policy e Permissions-Policy.
- CORS restrito às origens necessárias; APIs não tornam-se seguras apenas por CORS.
- Uploads com tipos permitidos, tamanho máximo, nome gerado, verificação e armazenamento fora da raiz pública.
- Dependências verificadas, lockfile, alertas e atualização periódica.
- Ambientes separados; produção sem dados reais em desenvolvimento.
- Processo de vulnerabilidade, resposta a incidentes e divulgação responsável.

### 9.2 Antipirataria e licenciamento

Nenhuma medida elimina pirataria; o objetivo é aumentar custo de abuso sem prejudicar clientes legítimos.

1. O servidor é a autoridade sobre produto, plano, validade, recursos e limites.
2. Licenças usam identificadores aleatórios; segredos nunca ficam em texto puro no banco.
3. Respostas de entitlement offline, se necessárias, são assinadas assimetricamente; o aplicativo contém apenas a chave pública.
4. Validação online usa TLS, nonce/timestamp, proteção contra replay e respostas de erro não reveladoras.
5. Ativações por dispositivo usam fingerprint minimizado e pseudonimizado, tolerante a mudanças razoáveis.
6. Limites e anomalias geram revisão e revogação graduais; oferecer desativação legítima.
7. Downloads usam autorização no servidor e URLs assinadas de curta duração.
8. Artefatos publicáveis são assinados; hashes são exibidos no canal oficial.
9. Ofuscação e hardening do cliente são defesa complementar, nunca raiz de confiança.
10. Recursos valiosos/segredos permanecem no backend; aplicativos não embarcam credenciais universais.

Prever modo offline com token assinado de curta validade e período de graça compatível com o produto. Revogação, mudança de relógio e indisponibilidade devem ter comportamento documentado.

### 9.3 Chaves e variáveis de ambiente

- Segredos somente no gerenciador de ambiente da plataforma ou cofre dedicado.
- Variáveis expostas ao cliente contêm apenas valores deliberadamente públicos.
- Credenciais distintas por ambiente e serviço, com privilégio mínimo.
- Rotação programada e imediata em incidentes; manter runbook de rotação.
- Chaves assimétricas privadas usadas em serviço restrito; nunca no repositório, logs ou bundles.
- `.env.example` documenta nomes e finalidade, sem valores reais.
- Detecção de segredos em pre-commit/CI e histórico tratado como comprometido se houver vazamento.
- Acesso humano à produção protegido por MFA, registro e revisão periódica.

## 10. Logs, auditoria, observabilidade e continuidade

### 10.1 Logs e auditoria

Logs operacionais devem ser estruturados e conter timestamp, nível, ambiente, serviço, request/trace ID e resultado. Não registrar tokens, senhas, cookies, chaves, corpo integral de formulários ou dados pessoais sem necessidade.

Auditoria é separada de logs de depuração e registra: login/MFA, mudanças de papel, exportações, alterações de licença, publicação, exclusões, downloads sensíveis e configuração. Eventos críticos devem ser append-only, com acesso restrito, retenção definida e proteção contra adulteração.

Métricas: latência, taxa de erro, saturação, filas, autenticação suspeita, falhas de licença, e-mail e conversões. Alertas precisam de severidade, responsável e runbook. Usar correlação entre frontend, backend, banco e workers sem expor PII.

### 10.2 Backup e recuperação

- PostgreSQL com backups automáticos, PITR quando a criticidade exigir e criptografia.
- Storage com versionamento/retention conforme classe do arquivo.
- Backups em conta/região logicamente separada quando possível.
- Retenção inicial: diários por 30 dias e mensais por 12 meses, ajustada a requisitos legais e custo.
- Teste de restauração trimestral; backup sem restauração testada não é controle confiável.
- Runbooks com RPO/RTO por domínio, responsáveis e comunicação de incidente.
- Exportação de configurações críticas e infraestrutura reproduzível.

Metas progressivas: MVP RPO 24 h/RTO 8 h; operação comercial madura RPO 1 h/RTO 4 h para licenças e identidade. Validar com impacto de negócio antes de contratar infraestrutura.

## 11. Engenharia de software

### 11.1 Versionamento

- Git com branch principal protegida e branches curtas.
- Pull requests pequenos, revisão obrigatória e checks verdes.
- Conventional Commits para histórico e automação; squash merge como padrão.
- Semantic Versioning para produtos/APIs publicados; calendário interno quando mais adequado ao site.
- Changelog por produto e ADRs para decisões significativas.
- Migrações de banco avançam de forma compatível; separar mudança destrutiva em etapas.
- Releases marcadas, reproduzíveis e com plano de rollback.

### 11.2 Estratégia de testes

| Nível       | Escopo                                                                           |
| ----------- | -------------------------------------------------------------------------------- |
| Estático    | TypeScript estrito, lint, formatação, schemas e análise de dependência           |
| Unitário    | regras de domínio, permissões, licenças e transformações                         |
| Integração  | banco real isolado, handlers, e-mail simulado, storage e webhooks                |
| Componente  | estados, formulários, acessibilidade e interações                                |
| E2E         | aquisição, login, feedback, download e operações administrativas críticas        |
| Segurança   | SAST, secrets, dependências, DAST seletivo e testes de autorização entre tenants |
| Performance | páginas-chave, endpoints críticos, concorrência e regressão de bundle            |
| Recuperação | migração, rollback operacional e restauração de backup                           |

Priorizar risco, não porcentagem cega de cobertura. Casos obrigatórios: usuário de um tenant não acessa outro, perfil insuficiente é negado no servidor, token expirado/reutilizado falha e licença revogada perde entitlement conforme política.

### 11.3 Deploy e ambientes

Ambientes: local, preview por PR, staging estável e produção. Dados e credenciais são isolados. Preview não deve acessar produção. Deploy na Vercel usa build imutável; Cloudflare permanece configurado de modo compatível com domínio, TLS, cache e plataforma.

Aplicar estratégia expand/migrate/contract para banco. Executar migração de produção como etapa controlada, com lock e observabilidade. Feature flags desacoplam deploy de lançamento. Rollback de aplicação não deve depender de reverter uma migração destrutiva.

### 11.4 Pipeline CI/CD recomendado

```text
Pull request
  -> instalação reproduzível
  -> lint + tipos + formatação
  -> testes unitários e de integração
  -> scans de segredo, dependência e código
  -> build de produção
  -> preview isolado
  -> smoke/E2E e auditoria de acessibilidade
  -> revisão humana
Merge na principal
  -> artefato/release identificável
  -> migração compatível e controlada
  -> deploy em produção
  -> smoke test + monitoramento
  -> promoção por feature flag / rollback se necessário
```

Produção requer aprovação para mudanças de alto risco. Dependabot/Renovate pode abrir atualizações, nunca promovê-las sem testes. Assinatura/proveniência de artefatos deve ser adicionada aos produtos distribuíveis.

### 11.5 Convenções de código

- TypeScript em modo estrito; evitar `any` e coerções não justificadas.
- Componentes de servidor por padrão; cliente apenas quando exige interação/browser.
- Regra de negócio fora de componentes, handlers e ORM.
- Funções pequenas, coesas e com efeitos explícitos.
- Erros de domínio tipados; mensagens públicas não revelam detalhes internos.
- Dependências externas encapsuladas por adaptadores.
- Acesso a dados por módulo; nenhum componente consulta banco diretamente.
- Validação em toda fronteira, inclusive dados externos e variáveis de ambiente.
- Comentários explicam “por quê”, não repetem o código.
- Internacionalização e acessibilidade consideradas desde os componentes base.

### 11.6 Convenções de nomenclatura

| Elemento               | Convenção                                                     |
| ---------------------- | ------------------------------------------------------------- |
| Arquivos de componente | `PascalCase` ou padrão único definido pelo projeto            |
| Funções e variáveis    | `camelCase`, nomes orientados à intenção                      |
| Tipos/classes          | `PascalCase`                                                  |
| Constantes globais     | `UPPER_SNAKE_CASE`                                            |
| Rotas/slugs            | `kebab-case`, em português no site público                    |
| Banco                  | `snake_case` físico; modelos conceituais em singular          |
| Variáveis de ambiente  | `UPPER_SNAKE_CASE`, prefixo público apenas quando intencional |
| Eventos                | `dominio.entidade.acao.vN`                                    |
| Permissões             | `recurso:acao`                                                |
| Testes                 | nome do comportamento esperado, próximo ao módulo             |

Termos canônicos devem constar em glossário. Evitar misturar português e inglês dentro da mesma camada: UI/conteúdo em português; código e esquema preferencialmente em inglês.

### 11.7 Estrutura de pastas recomendada

```text
/
├── docs/                 # arquitetura, ADRs, runbooks e glossário
├── prisma/               # schema, migrações e seeds seguros
├── public/               # somente ativos realmente públicos
├── src/
│   ├── app/              # rotas e layouts; composição fina
│   ├── modules/          # domínios independentes
│   │   └── <domain>/
│   │       ├── application/
│   │       ├── domain/
│   │       ├── infrastructure/
│   │       └── presentation/
│   ├── components/       # design system e composição compartilhada
│   ├── lib/              # infraestrutura transversal controlada
│   ├── config/           # configuração validada
│   ├── styles/           # tokens e estilos globais
│   └── types/            # tipos realmente globais
├── tests/                # fixtures e cenários transversais/E2E
└── scripts/              # automações operacionais versionadas
```

Não criar pastas genéricas como `utils` para acumular responsabilidades. Cada módulo expõe uma API pública limitada e não importa internals de outro módulo.

## 12. Design system e experiência visual

### 12.1 Direção do design system

O sistema deve ser baseado em tokens semânticos para cor, tipografia, espaço, raio, sombra, movimento e camadas. Componentes acessíveis, compostos e testáveis; variantes controladas, não combinações arbitrárias. Storybook ou catálogo equivalente entra quando o volume de componentes justificar.

### 12.2 Paleta recomendada

| Papel            | Cor base sugerida       | Uso                                  |
| ---------------- | ----------------------- | ------------------------------------ |
| Marca primária   | Azul elétrico `#2563EB` | ação, links e reconhecimento         |
| Marca profunda   | Azul-marinho `#0B1F3A`  | fundos institucionais e autoridade   |
| Inovação         | Ciano `#06B6D4`         | acentos, dados e destaques seletivos |
| Superfície clara | `#F8FAFC`               | fundo principal claro                |
| Texto principal  | `#0F172A`               | leitura em fundo claro               |
| Texto secundário | `#475569`               | apoio com contraste verificado       |
| Sucesso          | `#15803D`               | confirmação/status                   |
| Alerta           | `#B45309`               | atenção                              |
| Erro             | `#B91C1C`               | erro/ação crítica                    |

Os valores são direção inicial, não especificação final. Criar escalas e tokens semânticos, validar contraste em estados normal/hover/focus/disabled e evitar usar somente cor para comunicar status. Dark mode pode ser preparado por tokens, mas não deve atrasar o MVP.

### 12.3 Tipografia

Fonte principal recomendada: **Inter** ou **Geist**, variável e auto-hospedada quando a licença permitir. Uma única família reduz custo e preserva coesão. Escala fluida para títulos, corpo mínimo confortável, largura de linha de aproximadamente 60–75 caracteres e pesos limitados. Números tabulares para painéis quando necessário.

### 12.4 Estilo visual

Tecnologia precisa e confiável: layouts limpos, grid consistente, espaços generosos, fundos profundos usados com moderação, linhas e detalhes técnicos sutis, capturas reais de produto e ilustrações funcionais. Evitar excesso de gradientes, brilho, glassmorphism e animações decorativas. Movimento deve explicar hierarquia ou mudança de estado.

### 12.5 Componentes reutilizáveis previstos

- Primitivos: Button, Link, Input, Textarea, Select, Checkbox, Radio, Switch, Label.
- Feedback: Alert, Toast, Progress, Skeleton, EmptyState, ErrorState.
- Overlay: Dialog, Drawer, Popover, Tooltip, Dropdown.
- Navegação: Header, Footer, Breadcrumb, Tabs, Pagination, Sidebar.
- Conteúdo: Container, Stack, Grid, Card, Badge, Accordion, Table.
- Marketing: Hero, LogoCloud, FeatureGrid, ProductCard, Testimonial, CTA, FAQ.
- Produto: DataTable, FilterBar, StatusBadge, AuditTimeline, FileUploader.
- Formulários: FormField, ErrorSummary, ConsentField, Stepper.

Todo componente interativo terá teclado, foco visível, nomes acessíveis, estados completos e comportamento responsivo documentado.

### 12.6 Responsividade

Abordagem mobile-first, com breakpoints orientados ao conteúdo. Navegação, tabelas, formulários e painéis têm padrões específicos para telas pequenas, não apenas redução proporcional. Alvos de toque adequados; áreas críticas testadas em dispositivos reais, redes lentas e orientações diferentes. Não ocultar informação ou ação essencial no mobile.

### 12.7 Acessibilidade

- WCAG 2.2 AA como critério de aceite.
- HTML semântico, landmarks, hierarquia correta e skip link.
- Operação integral por teclado e foco previsível.
- Contraste validado e zoom/reflow sem perda até os critérios aplicáveis.
- Formulários com labels, instruções, erros associados e resumo de erros.
- Alternativas textuais úteis; legendas/transcrições para mídia.
- Respeito a `prefers-reduced-motion`.
- Testes automatizados complementados por leitor de tela e revisão manual.
- Conteúdo simples, idioma da página declarado e mensagens não ambíguas.

## 13. Performance, SEO e mensuração

### 13.1 Performance

- SSG/ISR para conteúdo estável; SSR somente quando personalização/frescor exigir.
- Server Components para reduzir JavaScript do cliente.
- Imagens dimensionadas, formatos modernos, carregamento adequado e CDN.
- Fontes locais/subsetadas e preload seletivo.
- Limites de bundle e monitoramento de regressão por rota.
- Cache por camada com chave, TTL e invalidação explícitos; jamais cachear resposta privada como pública.
- Queries indexadas, paginação por cursor quando apropriado e eliminação de N+1.
- Trabalho demorado fora da requisição via fila.
- Metas monitoradas por RUM e testes de laboratório.

Orçamento inicial por página pública principal: JavaScript cliente mínimo necessário, imagens hero otimizadas e ausência de scripts de terceiros sem proprietário/benefício mensurável.

### 13.2 SEO técnico

- Renderização indexável, URLs canônicas e sitemap segmentado.
- `robots.txt` por ambiente; staging e áreas privadas bloqueados e autenticados.
- Metadados únicos, Open Graph e cards sociais.
- Dados estruturados válidos para Organization, WebSite, Breadcrumb, Article, SoftwareApplication e FAQ apenas quando aplicáveis.
- Redirecionamentos controlados, página 404 útil e monitoramento de links quebrados.
- Hreflang somente ao existir conteúdo internacional equivalente.
- Paginação, filtros e parâmetros com política de indexação clara.
- Core Web Vitals, status HTTP correto e ausência de conteúdo duplicado.
- Área autenticada e páginas pessoais com `noindex` e controle de acesso real.

### 13.3 Analytics

Definir plano de mensuração antes de instalar ferramentas. Eventos usam taxonomia estável, versão e propriedades permitidas. Funil inicial: visita → interação com produto → CTA → formulário iniciado → lead confirmado → qualificação. Produto autenticado mede ativação, adoção, retenção e falhas, sempre minimizando dados.

Usar analytics compatível com consentimento e LGPD; IDs pseudônimos, retenção limitada, filtros de tráfego interno e acesso por função. Não enviar e-mail, nome, texto livre, token ou identificador de licença para ferramentas de marketing. Resultados devem alimentar decisões em painéis com definições documentadas.

### 13.4 Cookies e privacidade

- Inventário de cookies/trackers por finalidade, fornecedor, duração e base legal.
- Cookies estritamente necessários independem de consentimento; opcionais ficam bloqueados até escolha válida.
- Banner com aceitar, recusar e configurar no mesmo nível de clareza.
- Centro de preferências acessível e revogação tão fácil quanto consentir.
- Registro da versão da política e escolha, sem padrões manipulativos.
- Avisos de privacidade por contexto e coleta mínima.
- Processo para acesso, correção, portabilidade, oposição e exclusão conforme aplicável.
- Contratos com operadores, mapa de transferência internacional e retenção definida.
- Revisão jurídica brasileira antes do lançamento; arquitetura apoia conformidade, mas não substitui parecer legal.

## 14. Roadmap de desenvolvimento

| Fase                        | Escopo                                                                     | Critério de saída                                 |
| --------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------- |
| 0 — Descoberta e governança | objetivos, personas, inventário, riscos, ADRs, métricas e conteúdo         | escopo aprovado e riscos prioritários tratados    |
| 1 — Fundação                | repositório, design tokens, CI, ambientes, observabilidade, segurança base | build reproduzível e preview validado             |
| 2 — Site institucional      | home, sobre, contato, produtos, legal, SEO e analytics consent-aware       | conteúdo publicado, acessível e mensurado         |
| 3 — Produtos e blog         | catálogo, páginas individuais, CMS/editorial e captação                    | fluxo editorial e conversão operacionais          |
| 4 — Feedback beta           | inscrição, submissão, anexos, triagem e notificações                       | teste beta completo e seguro                      |
| 5 — Identidade e cliente    | login, MFA, organizações, painel e suporte                                 | isolamento de tenant e fluxos críticos testados   |
| 6 — Releases e licenças     | downloads, artefatos, entitlement, ativações e revogação                   | validação servidor, assinatura e auditoria ativas |
| 7 — Administração ampliada  | gestão integrada, permissões, relatórios e exportações                     | operação interna com menor privilégio e trilhas   |
| 8 — Escala SaaS             | cobrança, planos, filas, integrações, SSO e SLOs                           | métricas justificam escala e operação está madura |

Cada fase inclui modelagem de ameaças, acessibilidade, testes, observabilidade, documentação e plano de rollback. Itens futuros não devem ser “simulados” com segurança fraca; permanecem fora do ar até possuírem controles mínimos.

## 15. Governança arquitetural

Este documento orienta o projeto, mas mudanças são esperadas. Decisões relevantes devem gerar Architecture Decision Records em `docs/adr`, contendo contexto, opções, decisão e consequências. Revisar este documento a cada fase ou alteração material de produto, segurança, dados ou operação.

### Critérios para extrair um serviço do monólito

Extrair apenas quando houver pelo menos um sinal concreto: escala/latência independente, requisito de isolamento de segurança, ciclo de deploy divergente, tecnologia especializada ou ownership claro. Antes disso, reforçar limites modulares dentro da aplicação. Candidatos futuros: processamento de licenças, distribuição de artefatos, notificações e busca.

### Definition of Done transversal

Uma entrega não está concluída sem: aceite funcional; autorização no servidor; validação e estados de erro; acessibilidade; testes proporcionais ao risco; telemetria sem dados indevidos; documentação; migração/rollback quando aplicável; e revisão de privacidade/segurança para novos dados ou integrações.

## 16. Decisões arquiteturais consolidadas

1. A NEXACT será plataforma de ecossistema, não apenas site institucional.
2. A arquitetura inicial será monólito modular full-stack em Next.js e TypeScript.
3. PostgreSQL será a fonte de verdade; Prisma administrará acesso e migrações.
4. Vercel hospedará a aplicação; Cloudflare fornecerá DNS e proteção de borda de forma compatível.
5. Conteúdo público privilegiará SSG/ISR; fluxos privados serão dinâmicos e não cacheados publicamente.
6. Auth.js será a base de identidade, com MFA obrigatório para administração.
7. Autorização combinará RBAC e contexto/entitlements, sempre aplicada no servidor.
8. Multi-tenancy será modelado por organizações e memberships desde a área autenticada.
9. Segredos e operações críticas nunca residirão no frontend.
10. Licenças e direitos de uso terão autoridade no servidor; modo offline usará dados assinados e temporários.
11. Downloads privados usarão grants e URLs assinadas de curta duração; artefatos terão hash/assinatura.
12. Arquivos ficarão em storage de objetos, não no banco nem no filesystem da aplicação.
13. Tarefas assíncronas críticas evoluirão para fila e workers idempotentes.
14. Logs operacionais, auditoria e analytics serão fluxos distintos com minimização de dados.
15. Segurança seguirá ameaça/risco, OWASP ASVS 2 e defesa em profundidade.
16. Acessibilidade WCAG 2.2 AA e Core Web Vitals bons serão critérios de aceite.
17. O design system será orientado a tokens semânticos e componentes acessíveis.
18. LGPD será tratada por minimização, finalidade, consentimento quando aplicável e direitos do titular.
19. CI/CD bloqueará falhas de tipos, testes, build, segredos e vulnerabilidades relevantes.
20. Migrações serão compatíveis e feature flags separarão deploy de lançamento.
21. Backups terão restauração testada e objetivos de recuperação definidos por criticidade.
22. Serviços serão extraídos somente com evidência operacional ou requisito claro de isolamento.
23. ADRs registrarão mudanças arquiteturais; este documento será revisado por fase.

## 17. Próximos prompts recomendados

Use os prompts abaixo em sequência, anexando ou referenciando este documento como fonte obrigatória:

1. **Descoberta:** “Com base no Documento Mestre, crie o Product Requirements Document do MVP institucional da NEXACT, com escopo, fora de escopo, personas, jornadas, histórias, critérios de aceite e métricas.”
2. **Conteúdo:** “Crie a arquitetura de informação detalhada e o content brief de cada página pública da Fase 2, incluindo objetivo, mensagem, CTA, SEO e requisitos de conteúdo.”
3. **Design:** “Crie a especificação do design system NEXACT: tokens, escalas, componentes, variantes, estados, acessibilidade e critérios de aceite. Não implemente ainda.”
4. **Dados:** “Modele o banco conceitual e lógico das Fases 2 a 5, com relações, cardinalidades, invariantes, índices, retenção e estratégia multi-tenant. Não gere migrações ainda.”
5. **Segurança:** “Produza o threat model da NEXACT usando ativos, fronteiras de confiança, STRIDE, cenários de abuso, mitigação, risco residual e plano de verificação.”
6. **Identidade:** “Especifique autenticação, MFA, recuperação, sessões, organizações, RBAC/ABAC e matriz de permissões da NEXACT.”
7. **Beta:** “Crie o PRD e o modelo de estados do Centro de Feedback Beta, incluindo triagem, anexos, privacidade, notificações, moderação e métricas.”
8. **Licenciamento:** “Especifique o protocolo de licenciamento e entitlement online/offline, ativações, revogação, assinatura, anti-replay, privacidade do dispositivo e cenários de falha.”
9. **Operação:** “Crie os SLOs, plano de observabilidade, taxonomia de logs/auditoria, alertas e runbooks iniciais.”
10. **Entrega:** “Crie o plano executável da Fase 1, com backlog ordenado, dependências, critérios de aceite e checklist de segurança, sem escrever código.”
11. **Implementação:** “Implemente a Fase 1 aprovada em pequenas etapas, verificando cada entrega contra o Documento Mestre e os ADRs.”
12. **Revisão:** “Audite a implementação contra arquitetura, segurança, acessibilidade, performance, SEO e privacidade; classifique achados por severidade e proponha correções.”

---

**Regra de precedência:** requisitos legais e de segurança aprovados prevalecem sobre conveniência de implementação. Quando uma necessidade futura divergir deste documento, registrar um ADR e atualizar esta fonte de verdade antes de implementar.
