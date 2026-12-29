export const mensagemDe = (erro: unknown) =>
  erro instanceof Error ? erro.message : 'Algo deu errado. Tente de novo.'
