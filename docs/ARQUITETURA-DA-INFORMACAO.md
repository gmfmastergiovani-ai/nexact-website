# Arquitetura da Informação — NEXACT

**Versão:** 1.0  
**Escopo:** navegação institucional e rotas preparatórias, sem backend

## Princípios

- As rotas públicas respondem às intenções: entender, explorar, avaliar, aprender e contatar.
- Áreas autenticadas permanecem fora da navegação pública até estarem seguras e funcionais.
- O Header prioriza descoberta; o Footer oferece navegação abrangente e legal.
- Toda página interna usa breadcrumb e metadados próprios.
- Slugs públicos são estáveis, legíveis e escritos em português.

## Árvore de navegação

```text
/
├── /produtos
├── /nexactcad
├── /downloads
│   └── /downloads/nexactcad
├── /solucoes
├── /feedback-beta
├── /blog
│   └── /blog/[slug]
├── /sobre
├── /contato
├── /privacidade
├── /termos
├── /404
└── áreas futuras (não indexadas)
    ├── /login
    ├── /cliente
    ├── /dashboard
    └── /admin
```

## Navegação global

### Header

Home, Produtos, Downloads, Feedback Beta, Blog, Desenvolvedores, Sobre, Contato e CTA “Começar agora”.

### Footer

Empresa, Produtos, Recursos, Suporte e Legal, além de contato, redes futuras, versão do site e direitos autorais.

## Crescimento futuro

As páginas de catálogo seguem em `/produtos/[slug]`; o NexactCAD possui uma rota oficial dedicada em `/nexactcad` e distribuição em `/downloads/nexactcad`. Páginas por segmento ou caso de uso entram sob `/solucoes/[slug]`; categorias editoriais sob `/blog/categoria/[slug]`. Qualquer nova rota deve possuir intenção, proprietário, metadados, breadcrumb e política de indexação definidos.
