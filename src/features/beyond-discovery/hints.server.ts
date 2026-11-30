import "server-only";
export const hintCopy = {
  "01": [
    {
      text: "A Planta de Campo e as Notas de Levantamento descrevem o mesmo setor. Procure a referência que os dois registros compartilham.",
      documents: "D05 R5 + D06 R4",
      concept: "Referência comum entre planta e notas",
    },
    {
      text: "Use E1 como referência comum. Siga a cadeia dimensional oeste para reconstruir a posição da face externa e localizar o registro W3 nas notas.",
      documents: "D05 R5 + D06 R4",
      concept: "E1, cadeia oeste e W3",
    },
    {
      text: "Partindo de E1, some as parcelas 10,00, 2,10, P1, 3,20 e P2 indicadas na planta. Leia os valores de P1 e P2 no documento e compare o total com W3 nas notas. Calcule a diferença.",
      documents: "D05 R5 + D06 R4",
      concept: "Somar parcelas impressas e comparar com W3",
    },
  ],
  "02": [
    {
      text: "Procure R-4 e P-12 nos materiais físicos desta etapa. Essas duas referências foram preparadas para transferir uma direção sem medir o mapa.",
      documents: "D22 R2, D24, D25 R2, D26",
      concept: "Referências físicas de transferência",
    },
    {
      text: "Use D22 e D26 em conjunto: o overlay foi feito para trabalhar sobre o mapa. Faça coincidir as referências impressas antes de observar a direção.",
      documents: "D22 R2 + D26",
      concept: "Sobreposição física e alinhamento",
    },
    {
      text: "Use D26 impresso em transparência sobre D22, ambos a 100%, sem ajustar à página. Alinhe o quadro, faça R-4 coincidir e confira também P-12. Observe a linha transferida e leia no mapa a identificação que ela indica.",
      documents: "D22 R2 + D26; conferir D24 e D25 R2",
      concept: "Executar o overlay físico e interpretar a linha",
    },
  ],
  "03": [
    {
      text: "Retorne a D35–D38 e à sequência operacional: OBSERVAR → LIMITE → PASSAGEM. Releia cada parte antes de formular a regra.",
      documents: "D35–D38",
      concept: "Sequência operacional",
    },
    {
      text: "Distinga o que transmite orientação, o que pertence ao sistema e o elemento rejeitado. Examine os papéis de R-4, H-3, S1/S3, S2 e E-2 nos registros.",
      documents: "D35–D38",
      concept: "Funções distintas e exclusão fundamentada",
    },
    {
      text: "Depois de retirar aquilo que não pertence ao sistema, compare o que acontece com as referências independentes restantes em H-3. Formule a propriedade a partir dessa comparação.",
      documents: "D35–D38",
      concept: "Comparar referências após excluir o elemento rejeitado",
    },
  ],
} as const;
export const hint = (id: string, level: number) =>
  hintCopy[id as keyof typeof hintCopy]?.[level - 1]?.text ?? "";
