# NXT-00 — Diagnóstico e especificação inicial do NEXACT Tools

**Status:** concluído para entrada em NXT-01, com decisões pendentes explícitas  
**Data da auditoria:** 27 de setembro de 2026  
**Escopo:** documentação e desenho técnico; nenhuma funcionalidade de produção implementada  
**Produto:** NEXACT Tools (NXT)

## 1. Resultado executivo

O NEXACT Tools deve nascer em `https://nexact.com.br/tools` como um novo domínio funcional do monólito modular existente, e não como aplicação, banco ou design system paralelos. A base atual já oferece App Router, componentes de interface, metadados/SEO, contratos de API, validação, identidade, catálogo, feature flags e observabilidade que podem ser reutilizados seletivamente.

A primeira versão deve ser **local-first e sem login**: catálogo, busca, execução, favoritos e recentes funcionam no navegador. NEXACT ID só entra quando houver benefício concreto — sincronização entre dispositivos, histórico durável, workspace e integrações. Processamento server-side fica reservado a arquivos grandes, formatos que exijam bibliotecas nativas, tarefas assíncronas ou recursos PRO justificáveis.

O NXT não deve cadastrar cada ferramenta como um `App` comercial. O catálogo de ferramentas precisa de um registro próprio, tipado e versionado; no catálogo central, o NEXACT Tools pode futuramente existir como um único produto/módulo com entitlements para capacidades avançadas.

## 2. Escopo e não objetivos deste marco

Este documento:

- registra o estado encontrado no repositório;
- define a arquitetura de informação e a arquitetura técnica propostas;
- especifica um Tool Framework reutilizável;
- prioriza 28 candidatas e seleciona cinco para a primeira onda;
- propõe acesso, métricas, riscos, dependências, roadmap e critérios de aceite.

Não fazem parte do NXT-00:

- criar rotas `/tools`, componentes ou modelos de banco;
- implementar fórmulas, parsers, conversores ou uploads;
- mudar produção, publicar, fazer deploy ou criar release;
- prometer precisão normativa sem referência, conjunto de testes e revisão técnica;
- definir preços finais.

## 3. Diagnóstico do ecossistema atual

### 3.1 Stack e arquitetura encontradas

| Área       | Evidência no repositório                                                                  | Leitura para o NXT                                                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Aplicação  | Next.js 16.2, React 19.2, TypeScript 6, App Router em `src/app`                           | Hospedar `/tools` no mesmo app preserva SEO, navegação e operação.                                                                   |
| UI         | Tailwind CSS 3.4, design tokens, componentes em `src/components/ui` e layout global       | Reutilizar; ampliar apenas controles técnicos ausentes.                                                                              |
| Validação  | Zod 4 já é dependência e padrão no backend                                                | Usar o mesmo princípio nos contratos do framework; não misturar schema com apresentação.                                             |
| Dados      | PostgreSQL + Prisma 7; schema central amplo                                               | Não adicionar persistência no MVP anônimo. Evoluir por migration apenas quando sync/workspace for aprovado.                          |
| Identidade | NEXACT ID e serviço Supabase Auth existem; APIs versionadas estão presentes               | Integração futura é viável, mas a página `/login` ainda declara o fluxo público inativo. Não bloquear ferramentas simples por login. |
| Storage    | Adaptador preferencial Supabase Storage e abstrações de storage                           | Candidato para exportações duráveis futuras; não necessário para processamento local.                                                |
| APIs       | Route Handlers em `/api/v1`, envelope padronizado, OpenAPI e SDK interno                  | Reutilizar somente para tarefas server-side, sync e integração com NexactCAD.                                                        |
| Operação   | Feature flags, remote config, IAM/RBAC, logs, auditoria e observabilidade                 | Reutilizar para rollout e operação, reconhecendo limitações atuais descritas abaixo.                                                 |
| Testes     | Vitest, testes de integração, lint, typecheck, build, validação de assets e security scan | NXT deve entrar nos gates existentes e ganhar testes próprios por camada.                                                            |
| Deploy     | Vercel prevista; Cloudflare na arquitetura de referência                                  | Compatível com páginas públicas/edge cache; jobs pesados não devem depender de request síncrono.                                     |

O estilo arquitetural declarado e observado é um **monólito modular full-stack**. O NXT se encaixa nesse modelo como domínio isolado, com UI pública e processamento majoritariamente client-side. Extrair um serviço separado antes de haver carga, bibliotecas nativas ou requisitos de isolamento seria duplicação prematura.

### 3.2 Estado real versus capacidade prevista

Há diferença entre artefatos preparados e serviços comprovadamente ativos:

- o schema Prisma e os serviços cobrem identidade, catálogo, licenciamento, preferências, feature flags, logs e eventos;
- NEXACT ID possui rotas e serviço, mas `/login` ainda é uma página de “autenticação futura”;
- a telemetria de produto encontrada usa armazenamento em memória e consentimento opt-in; não é fonte durável para analytics de aquisição;
- o rate limit atual também usa `Map` em memória e não é distribuído;
- `SENTRY_DSN` aparece na configuração, mas a auditoria não comprova instrumentação ativa;
- feature flags locais são constantes tipadas e remote config existe no backend; o rollout do NXT precisa escolher uma fonte de verdade;
- o banco depende de configuração externa; a presença do schema não confirma disponibilidade em todos os ambientes.

Conclusão: NXT-01 pode reutilizar padrões e código, mas não deve declarar autenticação, analytics, rate limit distribuído ou persistência como “resolvidos” sem teste no ambiente-alvo.

### 3.3 UI/UX e ativos reutilizáveis

Reutilização imediata recomendada:

- `Header`, `Footer`, `Container`, `Section`, `Breadcrumb` e primitives de página;
- `Button`, `Input`, `Label`, `Checkbox`, `Card`, `Badge`, `Skeleton`, tipografia e estados de foco;
- padrão do catálogo de produtos para busca, filtros, contagem, estado vazio e paginação;
- `createPageMetadata`, `PageSchema`, sitemap, robots, canonical e ativos Open Graph;
- paleta Navy/Brand/Cyan, superfícies claras, raio e sombras do design system;
- skip link, foco visível, reduced motion e alvos mínimos já adotados.

Lacunas a cobrir no Tool Framework:

- `Select`, campo numérico robusto, unidade acoplada, ajuda/tooltip e mensagens inline;
- entrada tabular editável, importação por colar, dropzone e progresso;
- painel de resultado, avisos de precisão, copy/share/export e estados parcial/erro;
- visualização geométrica acessível com alternativa textual;
- padrões responsivos para resultados largos e tabelas.

### 3.4 Infraestrutura a compartilhar

| Compartilhar                | Como                                              | Limite                                                              |
| --------------------------- | ------------------------------------------------- | ------------------------------------------------------------------- |
| Site chrome e design system | composição direta                                 | Evitar que `/tools` adote identidade visual incompatível.           |
| Metadata/SEO e sitemap      | gerar a partir do registro de ferramentas         | Nunca indexar combinações infinitas de parâmetros.                  |
| Zod e contratos API         | validação na fronteira                            | Cálculo puro não deve depender do servidor.                         |
| NEXACT ID                   | sync, workspace e integrações opt-in              | Login não é requisito de execução básica.                           |
| Catálogo/licenciamento      | NXT como produto e capacidades PRO                | Não criar um `App` por ferramenta.                                  |
| Feature flags               | rollout por ferramenta/capacidade                 | Definir fonte única antes do lançamento.                            |
| Telemetria/consentimento    | eventos mínimos e sem conteúdo técnico do usuário | A implementação atual precisa de persistência/analytics apropriado. |
| Storage                     | arquivos e exports duráveis futuros               | Upload temporário deve ter retenção e exclusão explícitas.          |
| API/SDK                     | integração futura com NexactCAD                   | Versionar contratos e manter funções de domínio portáveis.          |

### 3.5 Riscos de acoplamento e regressão

1. **Layout global:** qualquer dependência do NXT no `Header`/`Footer` afeta o site inteiro; extensão de navegação deve ser testada em mobile.
2. **Bundle:** parsers CAD/GIS, bibliotecas geodésicas e visualizações não podem entrar no bundle global. Usar importação dinâmica por ferramenta.
3. **Schema central:** favoritos simples não justificam migrations. Persistência futura deve ser aditiva e separada dos modelos comerciais.
4. **NexactCAD:** compartilhar funções puras e contratos, não importar código desktop ou assumir que os formatos internos são estáveis.
5. **Beyond Discovery:** existe uma superfície grande e alterações locais não relacionadas no worktree; o NXT deve evitar `next.config.ts`, schema e layout raiz até haver necessidade aprovada.
6. **Precisão:** arredondar apenas na apresentação; manter valor interno com precisão documentada. Resultados não podem sugerir certificação profissional.
7. **Privacidade:** coordenadas, desenhos e memoriais podem ser sensíveis. Processamento local é preferência; analytics nunca recebe conteúdo bruto.
8. **SEO:** páginas programáticas rasas ou duplicadas podem degradar qualidade. Cada ferramenta indexada precisa de conteúdo original e útil.

## 4. Arquitetura proposta para `/tools`

### 4.1 Arquitetura de informação

```text
/tools
├── busca, categorias, destaques, favoritos e recentes
├── /categoria/[categoria]
│   └── landing editorial e catálogo filtrado
└── /[toolSlug]
    ├── descrição, entradas e exemplos
    ├── execução e resultados
    ├── copiar, limpar, compartilhar e exportar
    ├── método, hipóteses, precisão e privacidade
    ├── FAQ/conteúdo técnico revisado
    └── ferramentas relacionadas / integração NexactCAD
```

Slugs são permanentes, em português simples quando fizer sentido para busca, com aliases/redirecionamentos caso sejam renomeados. Categorias canônicas iniciais: `calculadoras`, `conversores`, `cad`, `topografia-geodesia`, `engenharia-civil`, `arquitetura-building` e `arquivos-processamento`.

### 4.2 Composição técnica

```text
App Router /tools (Server Components indexáveis)
        |
registro tipado de ferramentas + conteúdo editorial
        |
Tool Shell (Client Island por ferramenta)
   /          |             \
input      engine puro     output/actions
schema     versionado      copy/share/export
   \          |             /
 estado local, favoritos e recentes (browser storage)
        |
 API/worker opcional apenas para capacidades server-side
        |
 NEXACT ID + workspace + NexactCAD (fases posteriores)
```

Estrutura-alvo sugerida, a ser criada somente em NXT-01/NXT-02:

```text
src/app/tools/
src/modules/tools/catalog/
src/modules/tools/framework/
src/modules/tools/tools/<slug>/
src/modules/tools/integrations/
tests/tools/
```

Princípios:

- páginas e conteúdo chegam renderizados no servidor; o executor é uma ilha cliente;
- cada engine é uma função pura, determinística e sem dependência de React;
- registro e implementação são separados: o catálogo pode listar uma ferramenta sem carregar seu engine;
- ferramentas de arquivo carregam parser sob demanda e executam em Web Worker quando necessário;
- API é um adaptador opcional do mesmo contrato, não a fonte exclusiva de cálculo;
- limites de arquivo, tempo e memória são explícitos antes do processamento.

### 4.3 Catálogo, busca e descoberta

- busca inicial local sobre nome, aliases, problema, profissão, categoria e formatos;
- normalização de acentos e termos equivalentes (`declividade`, `inclinação`, `%`, `1:n`);
- filtros por categoria, entrada (`manual`, `tabela`, `arquivo`), disponibilidade e acesso;
- seções “mais usadas”, “recentes”, “favoritas” e “compatíveis com NexactCAD”;
- busca por URL (`?q=` e filtros) para navegação reproduzível, com canonical em `/tools`;
- migrar para busca server-side somente quando volume/conteúdo justificar.

### 4.4 Favoritos e recentes

- anônimo: `localStorage`, namespace e versão de schema, favoritos por slug e últimos 10 usos por timestamp;
- oferecer limpar histórico; não armazenar entradas, coordenadas ou nomes de arquivos em “recentes”;
- autenticado, em fase posterior: merge explícito entre local e nuvem, com `updatedAt` e resolução last-write-wins;
- falha ou bloqueio de storage não impede usar ferramentas.

### 4.5 Compartilhamento

- usar Web Share API quando disponível e fallback de copiar link;
- estado simples e não sensível pode virar query string versionada e validada;
- arquivos, coordenadas em lote, textos livres e dados potencialmente sensíveis não entram na URL por padrão;
- snapshots duráveis exigirão backend, expiração, controle de acesso e remoção;
- link inválido ou versão antiga abre a ferramenta com aviso recuperável, nunca executa silenciosamente.

### 4.6 Responsividade e acessibilidade

- mobile: formulário antes do resultado, ação principal fixa apenas se não ocultar conteúdo;
- desktop: painel de entradas e painel de resultado lado a lado quando houver espaço;
- tabelas usam scroll horizontal com cabeçalhos persistentes e opção de visualização em cards;
- todos os campos têm label, unidade, exemplo, descrição do erro e navegação por teclado;
- resultados relevantes usam região `aria-live` moderada; gráficos têm resumo tabular/textual;
- WCAG 2.2 AA, zoom a 200%, reduced motion e contraste fazem parte dos gates.

### 4.7 SEO e conteúdo

- metadata, canonical e JSON-LD `WebApplication`/`SoftwareApplication` coerentes com conteúdo visível;
- sitemap gerado do registro apenas para ferramentas publicadas e indexáveis;
- título orientado à tarefa, explicação do método, exemplo resolvido, limitações, FAQ real e revisão técnica;
- parâmetros compartilhados são `noindex` ou canonizados para a rota limpa;
- desempenho: conteúdo útil sem depender do JavaScript; engine e parser carregados depois;
- potencial de SEO da matriz abaixo é hipótese qualitativa. Volume, dificuldade e intenção devem ser validados com Search Console/planejador antes de determinar a ordem editorial.

## 5. Tool Framework

### 5.1 Contrato conceitual

Cada ferramenta registra:

- identidade: `id`, `slug`, nome, resumo, versão e status;
- descoberta: categoria, tags, aliases, profissões, formatos e ferramentas relacionadas;
- acesso: `free-anonymous`, `free-account-benefit` ou `pro-capability`;
- execução: modo `client`, `server` ou `hybrid`, limites e requisitos;
- SEO: title, description, canonical, indexabilidade, conteúdo/revisor e data de revisão;
- entrada: campos, tipos, unidade, defaults, exemplos, dependências e schema;
- saída: campos, unidade, precisão exibida, avisos e formatos exportáveis;
- segurança/privacidade: sensibilidade, retenção, compartilhamento e telemetria permitida;
- integração: comandos/formatos NexactCAD e versão do contrato quando aplicável.

O registro é fonte para catálogo, rotas, sitemap, busca, cards, feature flags e testes de completude. Fórmulas e parsers permanecem nos módulos das ferramentas.

### 5.2 Pipeline comum

```text
entrada bruta
→ parsing locale-aware
→ normalização de unidade
→ validação estrutural e de domínio
→ cálculo/processamento determinístico
→ resultado canônico
→ formatação por unidade/precisão
→ ações (copiar, compartilhar, exportar)
```

Regras:

- aceitar vírgula decimal em `pt-BR`, mas resolver separadores ambíguos explicitamente;
- armazenar internamente em unidade canônica e converter apenas nas fronteiras;
- distinguir erro de campo, erro de conjunto, aviso de hipótese e falha técnica;
- nenhuma exceção bruta chega ao usuário;
- “Limpar” volta aos defaults; “Reiniciar” também remove arquivo/estado transitório;
- copiar oferece valor, valor+unidade e resumo quando fizer sentido;
- exportação declara formato, encoding, delimitador, CRS/unidades e versão;
- precisão exibida é configurável dentro de faixa segura; cálculo não usa o valor arredondado como próxima entrada.

### 5.3 Tipos de input e resultado previstos

Inputs: número, texto controlado, enum, unidade, coordenada, ângulo DMS/decimal, linha repetível, tabela colável, arquivo, opção booleana e preset. Resultados: valor escalar, conjunto nomeado, tabela, aviso, relatório, arquivo gerado e visualização 2D não autoritativa.

O framework fornece componentes e comportamento, mas não tenta descrever toda UI em JSON. Ferramentas especiais podem compor componentes próprios sobre os mesmos contratos, evitando um “form builder” rígido.

### 5.4 Erros, precisão e confiança

Classes mínimas:

- `INPUT_INVALID`: campo ausente, formato ou faixa inválida;
- `ASSUMPTION_REQUIRED`: datum, CRS, convenção, unidade ou sentido não definido;
- `UNSUPPORTED`: entidade/formato/versão não suportada;
- `LIMIT_EXCEEDED`: tamanho, linhas, entidades ou tempo;
- `PROCESSING_FAILED`: falha recuperável sem exposição interna;
- `RESULT_WARNING`: resultado válido com hipótese ou tolerância relevante.

Cada ferramenta técnica terá referência do método, casos conhecidos, tolerância e golden tests. Ferramentas geodésicas declaram datum/época/CRS e biblioteca usada. Ferramentas de engenharia deixam claro que apoiam verificação preliminar e não substituem projeto, norma aplicável ou responsabilidade técnica.

### 5.5 Testabilidade

- unitários dos engines com casos nominais, limites, inválidos e propriedades/invariantes;
- golden files para import/export e parsers;
- testes de contrato do registro;
- integração de URL compartilhada, storage e fallback sem login;
- acessibilidade automatizada e navegação por teclado;
- testes de tamanho de bundle e lazy loading;
- revisão técnica independente para fórmulas de risco médio/alto.

## 6. Mapa inicial de ferramentas candidatas

Escalas: frequência/utilidade (`A` alta, `M` média, `B` baixa); complexidade (`B` baixa, `M` média, `A` alta); SEO (`A/M/B`, hipótese a validar). “Backend” indica necessidade no escopo básico. “Login” indica requisito básico. “CAD” indica potencial de integração futura com NexactCAD.

### 6.1 Calculadoras

| ID / ferramenta                     | Problema resolvido                                                          | Público                        | Freq. | Compl. | SEO | Backend | Login | CAD                            |
| ----------------------------------- | --------------------------------------------------------------------------- | ------------------------------ | ----- | ------ | --- | ------- | ----- | ------------------------------ |
| CAL-01 Inclinação, rampa e desnível | Converte altura/comprimento em %, grau e razão, resolvendo variável ausente | civil, arquitetura, obra       | A     | B      | A   | Não     | Não   | Sim, aplicar/anotar inclinação |
| CAL-02 Área por coordenadas         | Calcula área, perímetro e orientação de polígono por vértices               | topografia, civil, arquitetura | A     | M      | A   | Não     | Não   | Sim, polilinha/relatório       |
| CAL-03 Escala de desenho            | Converte medida real, medida no papel e escala; sugere escala de impressão  | CAD, arquitetura, estudantes   | A     | B      | A   | Não     | Não   | Sim, viewport/plot             |
| CAL-04 Curva circular simples       | Resolve raio, tangente, desenvolvimento, corda e deflexão                   | vias, topografia, civil        | M     | M      | M   | Não     | Não   | Sim, geometria auxiliar        |

### 6.2 Conversores

| ID / ferramenta                      | Problema resolvido                                                             | Público                   | Freq. | Compl. | SEO | Backend | Login | CAD                          |
| ------------------------------------ | ------------------------------------------------------------------------------ | ------------------------- | ----- | ------ | --- | ------- | ----- | ---------------------------- |
| CON-01 Unidades de engenharia        | Converte comprimento, área, volume, pressão, massa, vazão, ângulo e inclinação | todos os segmentos        | A     | B      | A   | Não     | Não   | Sim, preferências de unidade |
| CON-02 Ângulos decimal ↔ DMS ↔ gons  | Evita fórmulas manuais e erros de sinal/formatação                             | topografia, geodésia, CAD | A     | B      | A   | Não     | Não   | Sim, entrada de ângulos      |
| CON-03 Coordenadas geográficas ↔ UTM | Transforma ponto/lote com zona, hemisfério e datum explícitos                  | topografia, GIS, civil    | A     | A      | A   | Não*    | Não   | Sim, importar/localizar      |
| CON-04 Azimute ↔ rumo                | Converte quadrantes, azimute e formatos de relatório                           | topografia, cadastro      | A     | B      | A   | Não     | Não   | Sim, comandos COGO           |

`*` Viável client-side com biblioteca geodésica auditada; grids/datum transformations específicos podem exigir assets ou backend.

### 6.3 CAD

| ID / ferramenta                         | Problema resolvido                                                                    | Público                       | Freq. | Compl. | SEO | Backend        | Login | CAD    |
| --------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------- | ----- | ------ | --- | -------------- | ----- | ------ |
| CAD-01 Inspetor DXF                     | Resume versão, unidades, extents, layers, blocos, entidades e anomalias sem abrir CAD | projetistas, suporte, BIM/CAD | A     | M      | A   | Não p/ limites | Não   | Direta |
| CAD-02 Extrator de blocos/atributos DXF | Gera tabela CSV de blocos, contagens e atributos                                      | orçamento, CAD, facilities    | M/A   | M/A    | M   | Opcional       | Não   | Direta |
| CAD-03 Gerador de script CAD            | Converte tabela de pontos/comandos em script reproduzível                             | CAD, topografia               | M     | M      | M   | Não            | Não   | Direta |
| CAD-04 Auditor de layers                | Detecta nomes, cores, tipos, estados e padrões divergentes em DXF                     | coordenação CAD, escritórios  | M     | M      | M   | Não p/ limites | Não   | Direta |

### 6.4 Topografia/Geodésia

| ID / ferramenta                         | Problema resolvido                                                         | Público                     | Freq. | Compl. | SEO | Backend        | Login | CAD                     |
| --------------------------------------- | -------------------------------------------------------------------------- | --------------------------- | ----- | ------ | --- | -------------- | ----- | ----------------------- |
| TOP-01 COGO direta e inversa            | Calcula coordenada por azimute/distância ou distância/azimute entre pontos | topógrafos, civil           | A     | M      | A   | Não            | Não   | Sim, pontos/linhas      |
| TOP-02 Poligonal: fechamento e Bowditch | Calcula erro angular/linear, precisão e compensação preliminar             | topografia, estudantes      | A     | A      | A   | Não            | Não   | Sim, importar poligonal |
| TOP-03 Cota por nivelamento             | Processa ré/vante, desníveis, fechamento e compensação                     | topografia, obra            | A     | M/A    | A   | Não            | Não   | Sim, pontos/cotas       |
| TOP-04 Normalizador de pontos CSV/TXT   | Detecta/transforma PNEZD, PENZD, NEZ, delimitador, decimal e encoding      | campo, topografia, Civil 3D | A     | M      | A   | Não p/ limites | Não   | Sim, import/export      |

### 6.5 Engenharia Civil

| ID / ferramenta                          | Problema resolvido                                                        | Público                  | Freq. | Compl. | SEO | Backend | Login | CAD                |
| ---------------------------------------- | ------------------------------------------------------------------------- | ------------------------ | ----- | ------ | --- | ------- | ----- | ------------------ |
| CIV-01 Volume de corte/aterro por seções | Integra áreas médias entre estacas e resume balanço                       | terraplenagem, orçamento | A     | M      | M/A | Não     | Não   | Sim, perfis/seções |
| CIV-02 Quantitativo de concreto          | Calcula volume e perdas de sapatas, vigas, pilares, lajes e combinações   | obra, orçamento          | A     | M      | A   | Não     | Não   | Sim, quantitativo  |
| CIV-03 Vazão e seção de tubo (Manning)   | Resolve vazão, declividade, diâmetro/enchimento em verificação preliminar | drenagem, saneamento     | M/A   | A      | A   | Não     | Não   | Sim, redes futuras |
| CIV-04 Conversor de traço/consumo        | Organiza proporções, volume de betonada e consumo estimado                | obra, técnicos           | M     | M      | A   | Não     | Não   | Sim, tabelas/notas |

### 6.6 Arquitetura/Building

| ID / ferramenta | Problema resolvido | Público | Freq. | Compl. | SEO | Backend | Login | CAD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ARQ-01 Escada preliminar | Resolve espelho, piso, número de degraus, desenvolvimento e alertas configuráveis | arquitetura, obra | A | M | A | Não | Não | Sim, gerar guia 2D |
| ARQ-02 Programa de áreas | Consolida ambientes, área útil, circulação, técnica e totais | arquitetura, briefing | A | M | M/A | Não | Benéfico p/ salvar | Sim, tabela/ambientes |
| ARQ-03 Estimador de materiais de acabamento | Quantifica pisos/revestimentos, recortes, caixas e perdas | arquitetura, interiores, obra | A | M | A | Não | Não | Sim, quantitativo |
| ARQ-04 Iluminação preliminar por lúmens | Estima fluxo, quantidade e distribuição inicial com hipóteses explícitas | arquitetura, interiores | M/A | M | A | Não | Não | Sim, layout futuro |

### 6.7 Arquivos/Processamento

| ID / ferramenta                            | Problema resolvido                                                             | Público                             | Freq. | Compl. | SEO | Backend        | Login | CAD                       |
| ------------------------------------------ | ------------------------------------------------------------------------------ | ----------------------------------- | ----- | ------ | --- | -------------- | ----- | ------------------------- |
| ARQF-01 Validador CSV técnico              | Detecta encoding, delimitador, cabeçalho, tipos, duplicatas e linhas inválidas | engenharia, GIS, dados              | A     | M      | M   | Não p/ limites | Não   | Sim, pré-importação       |
| ARQF-02 GeoJSON/KML/CSV geográfico         | Converte geometrias simples preservando CRS declarado e relatório de perdas    | GIS, topografia                     | A     | A      | A   | Opcional       | Não   | Sim, intercâmbio futuro   |
| ARQF-03 Extrator de metadados PDF técnico  | Lista páginas, formatos, orientação, fonts e metadados sem alterar o arquivo   | documentação, CAD, qualidade        | M     | M      | M   | Não p/ limites | Não   | Não/indireta              |
| ARQF-04 Comparador de listas/quantitativos | Compara duas tabelas por chave, destaca adições, remoções e divergências       | orçamento, coordenação, suprimentos | A     | M      | M   | Não            | Não   | Sim, revisão de extrações |

## 7. Primeira onda selecionada

### 7.1 Critérios e pesos

| Critério                          | Peso | Como avaliar antes da implementação                                 |
| --------------------------------- | ---: | ------------------------------------------------------------------- |
| Utilidade/frequência profissional |  25% | recorrência no fluxo e número de perfis atendidos                   |
| Valor estratégico/NexactCAD       |  20% | ponte real para formatos, comandos ou aquisição do produto          |
| Capacidade de validar o framework |  20% | cobre input escalar, tabela, arquivo, avisos, export e visualização |
| Risco/esforço                     |  15% | menor dependência normativa e execução local viável                 |
| Potencial orgânico                |  15% | intenção de busca e conteúdo técnico defensável                     |
| Privacidade/acesso anônimo        |   5% | valor completo sem conta e preferencialmente local                  |

SEO é critério qualitativo até existir pesquisa de palavras-chave. A seleção técnica prioriza aprender sobre o produto e o framework, não apenas lançar as cinco ferramentas mais fáceis.

### 7.2 Seleção

1. **CON-01 — Conversor de unidades de engenharia.** Âncora de aquisição, baixa complexidade, testa unidades, precisão, troca bidirecional, copiar e URL compartilhável.
2. **CAL-01 — Inclinação, rampa e desnível.** Alta utilidade transversal; testa variáveis derivadas, múltiplas representações, alertas e conteúdo SEO sem norma embutida por padrão.
3. **TOP-01 — COGO direta e inversa.** Diferencia o NXT de calculadoras genéricas; testa coordenadas, ângulos, convenções, tabela de resultados e futura ação no NexactCAD.
4. **TOP-04 — Normalizador de pontos CSV/TXT.** Testa colar/tabela/arquivo, detecção de formato, preview, avisos, privacidade local e exportação — um fluxo profissional hoje sujeito a ajustes manuais.
5. **CAD-01 — Inspetor DXF.** Cria a ponte mais clara com NexactCAD; testa parser lazy-loaded, limites, relatório, entidades não suportadas e possível CTA contextual para abrir/corrigir no produto.

### 7.3 Condições antes de iniciar cada uma

- CON-01: matriz oficial de dimensões/unidades e política para conversões convencionais versus físicas;
- CAL-01: nomenclatura inequívoca para projeção horizontal, comprimento inclinado e desnível;
- TOP-01: convenção de azimute, quadrantes, eixos, sinal e casos de referência revisados por especialista;
- TOP-04: amostras anonimizadas reais, formatos-alvo e política para ambiguidade decimal/delimitador;
- CAD-01: subconjunto DXF suportado, licença da biblioteca/parser, limite de arquivo e corpus de fixtures.

UTM/geográficas, poligonal e cálculos hidráulicos ficam fora da onda 1 apesar do valor, pois exigem uma política mais madura de datum, bibliotecas, validação e responsabilidade técnica.

## 8. Modelo de acesso candidato

### Free sem login

- executar todas as ferramentas simples e as cinco da onda 1 dentro de limites razoáveis;
- favoritos e recentes locais;
- copiar, compartilhar estado não sensível e exportação básica;
- conteúdo, exemplos, método e limitações completos;
- nenhum bloqueio artificial após número de usos.

### Free com login, somente quando agrega valor

- sincronizar favoritos, recentes e preferências de unidade/precisão;
- salvar presets e histórico escolhido pelo usuário;
- workspace pessoal, reabrir trabalhos e compartilhar privadamente;
- enviar resultado diretamente a um produto NEXACT quando a integração existir.

O usuário continua podendo executar a ferramenta sem se cadastrar; o convite à conta ocorre depois que o benefício aparece.

### PRO

- lote grande/automação, processamento pesado ou assíncrono;
- armazenamento e histórico duráveis com governança;
- templates de equipe, revisão, aprovação e trilha auditável;
- exportações avançadas e integrações bidirecionais NexactCAD/API;
- recursos que gerem custo operacional real ou valor de workflow recorrente.

Não devem ser PRO: copiar resultado, ver método/limitações, precisão razoável, limpar, uso ocasional ou conversão unitária simples.

Entitlements futuros devem usar catálogo/licenciamento central por **capacidade** (`tools.batch.large`, `tools.workspace.team`, `tools.nexactcad.send`), não condicionais espalhadas na UI.

## 9. Diferenciação e redução de etapas

Fluxos profissionais atuais combinam software robusto e etapas auxiliares. A oportunidade do NXT não é substituir AutoCAD, Civil 3D ou QGIS, mas resolver o trecho rápido entre “tenho um dado” e “posso usá-lo com confiança”.

| Fluxo atual                           | Fricção observável                                                                  | Proposta NXT                                                                                |
| ------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| AutoCAD: abrir desenho e usar medição | exige arquivo/app/contexto mesmo para uma checagem rápida                           | cálculo/validação instantânea, linkável e mobile; enviar geometria ao CAD depois            |
| AutoCAD Data Extraction               | wizard percorre fonte, objetos, propriedades, refinamento e saída                   | presets focados: soltar DXF → escolher bloco/campo → preview → CSV, com relatório de perdas |
| Civil 3D COGO/pontos                  | poderoso, mas envolve desenho, estilos, formato de pontos e configuração            | COGO e normalização prévia independentes do projeto; saída pronta para importar             |
| QGIS Processing                       | seleção de algoritmo/CRS e riscos de camadas com CRS distintos                      | ferramentas estreitas com CRS explícito, preview, aviso de mismatch e receita de saída      |
| Planilhas                             | fórmulas copiadas, unidades implícitas, versões divergentes e pouca rastreabilidade | engine versionado, unidades visíveis, validação por linha, resumo e export reproduzível     |
| Calculadoras web genéricas            | método, precisão, privacidade e exportação frequentemente opacos                    | método/referência, processamento local, unidades profissionais e integração NEXACT          |

Referências oficiais usadas para caracterizar os fluxos, não para copiar interfaces:

- [AutoCAD Quick Measure Area](https://help.autodesk.com/cloudhelp/2022/ENU/AutoCAD-WhatsNew/files/GUID-6A64DC6D-1C24-48BB-B884-DAAD2E83238C.htm)
- [AutoCAD Data Extraction Wizard](https://help.autodesk.com/cloudhelp/2026/ENU/AutoCAD-Core/files/GUID-D1433C93-0E7F-46D0-8D05-78DF3626B146.htm)
- [Civil 3D — Coordinate Geometry](https://help.autodesk.com/cloudhelp/2024/ENU/Civil3D-UserGuide/files/GUID-D0C63AB4-03B4-4A68-A630-A35CC1712028.htm)
- [Civil 3D — Points](https://help.autodesk.com/cloudhelp/2022/ENU/Civil3D-UserGuide/files/GUID-3481A6B7-B16E-4636-8FC0-F28119CEC0FD.htm)
- [QGIS Processing Toolbox e observações sobre projeções](https://docs.qgis.org/3.44/en/docs/user_manual/processing/toolbox.html)

Diferenciais defensáveis a perseguir:

- entrada tolerante (colar, tabela e arquivo) com normalização explícita;
- resultado acompanhado de hipóteses, versão do engine e relatório de qualidade;
- transformação encadeada sem reentrada manual: validar → converter → exportar;
- privacy-by-default/local-first;
- presets brasileiros e terminologia `pt-BR`, sem embutir norma desatualizada;
- interoperabilidade real com NexactCAD, não apenas CTA de marketing;
- URLs rápidas para casos escalares e workspace para fluxos duráveis.

## 10. Analytics e indicadores

Eventos mínimos, condicionados à política de consentimento:

- catálogo visualizado, busca executada (termo agregado/sanitizado), ferramenta aberta;
- execução iniciada/concluída/falhou, classe de erro e duração em buckets;
- ação copiar/compartilhar/exportar e CTA NexactCAD;
- nunca enviar valores, coordenadas, conteúdo de arquivos, nomes de arquivo ou resultado bruto.

KPIs: uso recorrente anônimo, conclusão, erro por classe, tempo até resultado, retorno em 7/30 dias, adoção de favoritos, exportações, entrada orgânica por ferramenta e conversão contextual para NexactCAD. Métrica não deve exigir identificação individual.

## 11. Riscos, dependências e mitigação

| Risco/dependência                       | Impacto                            | Mitigação / gate                                                                                    |
| --------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------- |
| Fórmula ou transformação incorreta      | Alto, decisão profissional errada  | referências, revisão de domínio, golden tests, tolerâncias e aviso de escopo                        |
| Ambiguidade de unidades/locale/CRS      | Alto                               | unidade sempre visível; parsing explícito; bloquear execução quando hipótese for indispensável      |
| Parser malicioso ou arquivo excessivo   | Alto                               | processamento local isolado, limites, timeout/worker, sem execução de conteúdo e corpus adversarial |
| Bundle/performance                      | Médio/alto para SEO                | registro sem imports de engines; dynamic import; budgets por ferramenta                             |
| Analytics atual não durável             | Médio                              | definir solução consent-aware e contrato de eventos em NXT-01; não bloquear MVP                     |
| Auth pública ainda inativa              | Médio para sync, baixo para onda 1 | local-first; tratar conta/workspace como fase posterior                                             |
| Rate limit em memória                   | Alto se houver upload/API pública  | backend não entra antes de rate limit distribuído e quotas                                          |
| Schema central sobrecarregado           | Médio                              | sem modelos NXT no MVP; ADR antes de favorites/workspace persistente                                |
| SEO sem dados quantitativos             | Médio                              | pesquisa de keywords + baseline Search Console antes da onda editorial                              |
| Normas e tabelas mudam                  | Alto                               | não hardcode silenciosamente; registrar jurisdição, edição e data de revisão                        |
| Integração NexactCAD sem contrato       | Alto                               | contrato versionado, capability negotiation e fixtures compartilhadas                               |
| Alterações não relacionadas no worktree | Alto para regressão                | commits/PRs NXT isolados; não “limpar” nem sobrescrever trabalho existente                          |

## 12. Decisões pendentes

| ID    | Decisão                                                                        | Dono sugerido            | Prazo/gate                           |
| ----- | ------------------------------------------------------------------------------ | ------------------------ | ------------------------------------ |
| DP-01 | Confirmar `/tools` no domínio principal e nome público “NEXACT Tools”          | Produto/Marca            | antes de NXT-01                      |
| DP-02 | Definir fonte única de feature flags no runtime                                | Plataforma               | NXT-01                               |
| DP-03 | Escolher analytics consent-aware e retenção                                    | Produto/Privacidade      | antes de beta público                |
| DP-04 | Validar keywords, concorrência e baseline orgânico                             | Growth/SEO               | antes da onda 1 editorial            |
| DP-05 | Nomear revisores técnicos e processo de aprovação                              | Engenharia/Especialistas | NXT-02                               |
| DP-06 | Aprovar biblioteca/licença e subset DXF                                        | Tech lead/NexactCAD      | antes de CAD-01                      |
| DP-07 | Definir formatos reais e fixtures anonimizadas de pontos                       | Topografia/QA            | antes de TOP-04                      |
| DP-08 | Definir contrato de integração web ↔ NexactCAD                                 | Times NXT/CAD            | antes de integrações                 |
| DP-09 | Definir limites gratuitos e política de arquivos/retention                     | Produto/Security         | antes de qualquer backend de arquivo |
| DP-10 | Decidir se preferências NXT ampliam `UserPreference` ou formam domínio próprio | Arquitetura              | fase Workspace                       |

## 13. Roadmap revisado

### NXT-00 — Diagnóstico e especificação (este marco)

Documento, mapa de candidatas, primeira onda, acesso, riscos e gates. Nenhuma produção.

### NXT-01 — Foundation e arquitetura de informação

- criar limites do módulo, registro tipado mínimo e feature flag;
- criar shells de `/tools`, categoria e ferramenta sem engines produtivos;
- integrar navegação, metadata, sitemap, breadcrumbs e conteúdo placeholder controlado;
- definir analytics/privacy, budgets, ADRs e estratégia de testes;
- adicionar primitives de UI necessárias e prova de lazy loading.

Saída: catálogo navegável atrás de flag, sem anunciar ferramentas prontas.

### NXT-02 — Tool Framework

- implementar contratos, pipeline, estado local, unidades/precisão, erros e ações;
- favoritos/recentes anônimos, share seguro e export adapters;
- harness de testes e uma ferramenta de referência não publicada ou fixture técnica;
- documentação para autores de ferramentas.

Saída: framework aprovado contra casos escalar, tabela e arquivo simulados.

### NXT-03A — Onda 1A: baixo risco

- CON-01 e CAL-01;
- conteúdo/revisão, SEO, acessibilidade, analytics e rollout controlado.

### NXT-03B — Onda 1B: geometria e dados

- TOP-01 e TOP-04;
- fixtures profissionais, import/export e worker para lotes.

### NXT-03C — Onda 1C: CAD

- CAD-01 após decisão do parser/subset DXF;
- corpus de compatibilidade, limites e ponte contextual com NexactCAD.

Separar a onda reduz blast radius e permite corrigir o framework antes do parser CAD.

### NXT-04 — Ondas funcionais 2+

Priorização por dados de uso, busca, feedback e prontidão técnica. Candidatas de maior risco entram somente após políticas de CRS/normas.

### NXT-05 — Workspace

Conta opcional, sync de preferências/favoritos, presets, trabalhos salvos e histórico escolhido. Migration e retenção somente aqui, após ADR.

### NXT-06 — Integrações

Contratos versionados e ações abrir/enviar/receber com NexactCAD; API/SDK, batch e automação conforme demanda.

### NXT-07 — Hardening e release

Threat model, performance/carga, acessibilidade manual, observabilidade durável, recuperação, legal/privacidade, runbooks, beta e release gradual.

## 14. Critérios objetivos de aceite

### NXT-00 concluído quando

- [x] stack, arquitetura, auth, banco, analytics, UI e infraestrutura foram auditados com evidências do repositório;
- [x] estado real e capacidade apenas preparada foram distinguidos;
- [x] arquitetura de `/tools` cobre catálogo, categorias, rota individual, busca, favoritos, recentes, share e responsividade;
- [x] Tool Framework cobre metadata, inputs, validação, processamento, resultado, copy, reset, share, export, erros, unidades e precisão;
- [x] 20–30 candidatas profissionais estão registradas nas sete categorias solicitadas com todos os atributos;
- [x] cinco candidatas foram selecionadas por critérios explícitos sem implementação;
- [x] modelo Free anônimo / Free com benefício / PRO foi definido sem captura artificial;
- [x] diferenciação, riscos, dependências, decisões pendentes e roadmap foram registrados;
- [x] nenhuma rota, schema, dependência, produção, deploy ou release foi alterado.

### Entrada em NXT-01 autorizada quando

- [ ] DP-01 (marca/URL) e DP-02 (feature flag) estiverem decididas;
- [ ] houver owner de produto, tech lead e responsável por conteúdo/SEO;
- [ ] NXT-01 tiver escopo explícito sem engines de produção;
- [ ] baseline de `lint`, `typecheck`, testes e `build` estiver verde no commit/base escolhido;
- [ ] mudanças locais não relacionadas estiverem isoladas ou claramente preservadas;
- [ ] budgets iniciais forem aceitos: sem parser no bundle global, rotas públicas renderizáveis sem JS e regressão de navegação zero;
- [ ] ADR confirmar módulo dentro do monólito e política local-first.

### Saída de NXT-01 / entrada em NXT-02

- registro tipado valida unicidade de id/slug, categoria, status, acesso e SEO;
- rotas e navegação funcionam atrás de flag em mobile/desktop;
- sitemap/canonical/indexação têm comportamento testado;
- componentes base atendem teclado, foco, erro e 200% zoom;
- analytics e privacidade têm contrato aprovado, mesmo que a coleta permaneça desligada;
- nenhuma ferramenta é anunciada como disponível.

## 15. Arquivos e evidências principais consultados

- `package.json`, `next.config.ts`, `tailwind.config.ts`, `.env.example`;
- `src/app/layout.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/login/page.tsx`;
- `src/components/ui/*`, `src/components/layout/*`, `src/components/products/ProductCatalog.tsx`;
- `src/lib/metadata.ts`, `src/components/seo/PageSchema.tsx`;
- `src/server/auth/*`, `src/server/nexact-id/*`, `src/server/telemetry/*`, `src/server/middleware/*`;
- `prisma/schema.prisma`;
- `docs/ARQUITETURA-MESTRE-NEXACT.md`, `docs/ARQUITETURA-DA-INFORMACAO.md`, `docs/CENTRAL-APIS.md`, `docs/NEXACT-ID.md`, `docs/TELEMETRY-DIAGNOSTICS.md`, `docs/NEXACT-INTERNAL-SDK.md` e `docs/NEXACTCAD-PRODUCT-PAGE.md`;
- testes de integração e configuração de Vitest/ESLint/TypeScript.

## 16. Registro da entrega

Foi criado apenas este documento. Não houve implementação, alteração de dependência, migration, produção, publicação, deploy ou release. Como o worktree já continha muitas mudanças e arquivos não rastreados alheios ao NXT, eles foram preservados e não fazem parte desta entrega.
