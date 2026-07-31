# Índice de runbooks

Runbooks detalhados serão implementados junto aos serviços, mas os seguintes são gates operacionais:

| Runbook | Gatilho | Owner inicial |
|---|---|---|
| Autenticação degradada | erro/latência de login acima do SLO | Platform/Identity |
| Reuse de refresh token | sinal de roubo/replay | Security/Identity |
| Banco indisponível | readiness e taxa de erro | Platform/SRE |
| Fila/DLQ crescente | atraso de processamento | Platform/SRE |
| Artefato comprometido | hash/assinatura inválida | Distribution/Security |
| Rollback de release | regressão/SLO queimando | Release owner |
| Restauração de backup | perda/corrupção ou exercício | SRE/Data |
| Vazamento de segredo | detecção em scan/log | Security |
| Incidente de privacidade | exposição/uso indevido | Security/Privacy |

Todo runbook deve conter impacto, diagnóstico seguro, mitigação, rollback, comunicação, escalonamento, validação final e evidências. Comandos destrutivos exigem confirmação explícita e alvo verificado.

