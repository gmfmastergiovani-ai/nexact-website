# Arquitetura da experiência administrativa

NEXACT Admin consome exclusivamente APIs administrativas e não recebe segredos nem acesso direto ao banco. A autorização no frontend serve à experiência; a decisão definitiva sempre ocorre no backend.

## Shell responsivo

- Grid/flex fluido, sem dimensões absolutas para a área útil.
- Um único owner de scroll por região. `min-height: 0`/`min-width: 0` evitam overflow inacessível.
- Cabeçalho e ações críticas podem ser sticky, sem encobrir foco ou conteúdo.
- Tabelas usam paginação no servidor, colunas prioritárias/visão em cards em telas estreitas e scroll horizontal somente na região da tabela.
- Zoom/DPI é tratado como redução efetiva de viewport, sem user-agent branching.
- Modais respeitam viewport, foco preso/restaurado e corpo rolável; ações continuam acessíveis.

## Matriz obrigatória de QA

Resoluções 1366×768, 1920×1080 e 2560×1440; janela não maximizada; escalas 100%, 125%, 150%, 175% e 200%. Validar teclado (Tab, Shift+Tab, Enter, Escape, Page Up/Down, Home/End), mouse, touchpad, foco visível, leitor de tela e contraste. Nenhum controle pode depender apenas de hover ou cor.

## Dados e desempenho

Todas as listas usam filtros allowlisted, paginação no servidor, abort de requests obsoletas e limites. Dashboard usa agregações próprias e sinaliza atraso/frescura; nunca busca todas as linhas para somar no navegador. Development/Testing podem usar fixtures identificadas; Production nunca recebe seed fictício.

