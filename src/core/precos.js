// Desconto em porcento, arredondado a favor de quem vende. Nunca sai de graça.
export const comDesconto = (preco, porcento = 0) => Math.max(1, Math.ceil((preco * (100 - porcento)) / 100));
