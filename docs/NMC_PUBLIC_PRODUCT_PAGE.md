# Página pública do NEXACT Marketing Center

A rota pública `/marketing-center` apresenta o NEXACT Marketing Center no portal institucional, sem incorporar ou duplicar a aplicação autenticada.

## Objetivo e público

A página explica a proposta do NMC para empresas, equipes, profissionais e operações que precisam centralizar marketing. A comunicação não fixa um ICP nem apresenta preço ou oferta comercial definitiva.

## Estrutura

- Hero com proposta de valor e status `Commercial Preview`.
- Problema de fragmentação e jornada conectada do NMC.
- Capacidades de criação, publicação, campanhas, automação, relacionamento, Performance e Intelligence.
- IA transversal, Campaign como workspace e Scenario Planning explicitamente identificado como simulação.
- Governança, Learning Center, CTA controlado e FAQ.
- Representação conceitual da interface identificada como tal.

## CTAs e isolamento

- `Conheça o NMC` navega para o conteúdo da própria página.
- `Acessar NMC` abre a rota institucional `/marketing-center/acessar` em nova aba, com `noopener noreferrer`, antes do encaminhamento controlado à aplicação privada.
- O destino privado é mantido apenas na configuração de runtime `NMC_APPLICATION_URL`; se estiver ausente ou inválido, a rota falha fechada para o contato institucional.
- `Falar com a NEXACT` reutiliza a rota institucional `/contato`; não foi criado formulário novo.
- Os três destinos são mantidos em um registro único: navegação interna, aplicação e contato institucional.
- A página não transfere tokens, não concede acesso e não altera a autenticação da Commercial Preview.
- A URL da aplicação é normalizada para a raiz HTTPS, sem query string, fragment ou redirect intermediário.

## Commercial Preview navegável

A página diferencia exploração interna de efeitos externos. Usuários autorizados podem navegar, criar e editar rascunhos e executar simulações governadas no tenant sintético. Publicação externa, envio, moderação, cobrança e checkout permanecem bloqueados.

## SEO

- Título absoluto: `NEXACT Marketing Center | Marketing em um só lugar`.
- Description específica, canonical `/marketing-center`, Open Graph e Twitter Card.
- Arte social própria em `/assets/social/opengraph/og-marketing-center.png`.
- Dados estruturados `WebPage`, sitemap e headings semânticos.

## Limitações e estágio

- O NMC permanece em `Commercial Preview`, com acesso controlado.
- Planos e condições comerciais continuam em definição para o piloto.
- Capacidades de publicação, Inbox e integrações dependem dos providers e APIs disponíveis.
- IA é assistiva; Findings, recomendações e cenários não substituem decisão humana.
- A representação visual da página não é apresentada como screenshot funcional.

## Verificação

1. Abra `https://nexact.com.br/marketing-center`.
2. Confira Hero, Commercial Preview e jornada.
3. Percorra capacidades, IA, campanhas, governança e FAQ.
4. Use `Acessar NMC` e confirme o destino autenticado sem parâmetros sensíveis.
5. Valide a página em desktop, tablet e smartphone.
6. Com um usuário autorizado, confirme que a Commercial Preview mantém o Learning Center.
