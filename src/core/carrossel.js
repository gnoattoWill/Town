// Contas do carrossel: as opções dão a volta, sem começo nem fim. Funções puras.

// Quantos lugares a opção está abaixo (+) ou acima (-) do meio, pelo caminho mais curto
export function lugarNoCarrossel(opcao, posicao, total) {
  const volta = (((opcao - posicao) % total) + total) % total;
  return volta > total / 2 ? volta - total : volta;
}

// A opção que está mais perto do meio
export const opcaoNoMeio = (posicao, total) => ((Math.round(posicao) % total) + total) % total;
