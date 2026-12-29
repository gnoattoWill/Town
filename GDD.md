# TOWN: Game Design Document

| | |
|---|---|
| Versão | 0.27 (guildas e missões) |
| Atualizado em | 29/12/2026 |
| Gênero | JRPG por turnos com defesa em tempo real |
| Plataforma | Android (Google Play), protótipo jogável no navegador |
| Tecnologia | Three.js r128, JavaScript em módulos, sem etapa de build; Capacitor no app |
| Equipe | 1 pessoa, desenvolvimento pelo celular com Claude |

**Como ler este documento**

- Texto normal: definido, ou padrão adotado até alguém mudar.
- `[PROPOSTA]`: sugestão para você aprovar ou trocar.
- `[DECIDIR]`: só você pode responder. A lista completa está na seção 14.
- `[JÁ EXISTE]`: funciona no código hoje.
- Todos os números são pontos de partida para teste, não valores finais.

---

## 1. Visão

**Frase do jogo:** um JRPG de bolso em que o turno do inimigo é tão ativo quanto o seu: leia o golpe, apare no tempo certo e transforme defesa em ataque.

**Pilares** (toda ideia nova precisa servir a pelo menos um)

1. **O parry é a estrela.** Visual, som, inimigos e progressão existem para deixá-lo gostoso.
2. **Sessões curtas.** Uma batalha comum dura de 1 a 2 minutos, e o jogo pode ser interrompido a qualquer momento.
3. **Justo e legível.** O jogador sempre entende por que levou dano.
4. **Pequeno e terminado.** Poucos inimigos muito bem animados valem mais que muitos genéricos.

**Inspiração e identidade:** *Clair Obscur: Expedition 33* é referência de mecânica (turnos + esquiva + parry). Nome, personagens, interface, músicas, textos e estilo visual de Town devem ser próprios.

**Fora do escopo da versão 1.0:** multiplayer, chat, vários mapas grandes, gacha/loot box, dublagem completa, iOS, servidor próprio.

## 2. Público

- Fãs de JRPG que jogam no celular e gostam de desafio de reflexo.
- Classificação pretendida: `[DECIDIR]`. Sugestão: violência fantasiosa leve, sem sangue.
- Idiomas: português (Brasil) no início; inglês antes do lançamento `[PROPOSTA]`.

## 3. Loop de jogo

```
Cidade → preparar grupo → explorar área → batalha → recompensa → melhorar → chefe → nova área
```

- **Segundo a segundo:** ler a animação do inimigo e reagir.
- **Minuto a minuto:** gastar MP com inteligência durante a batalha.
- **Sessão (10 min):** avançar um trecho de área e melhorar algo.
- **Longo prazo:** derrotar chefes, abrir áreas e avançar a história.

**A cidade como centro** `[PROPOSTA]`: o nome *Town* pede uma cidade que importe. Ela começa quase vazia, e cada área concluída traz moradores que abrem ferreiro, loja, treino e missões.

## 4. Combate

### 4.1 Estrutura do turno

`[JÁ EXISTE]` O grupo age primeiro, um personagem por vez; depois cada inimigo vivo ataca. Se um slime encostar no jogador no mapa, é emboscada e os inimigos começam. Se o jogador acertar primeiro, o grupo começa.

- **Turno do jogador:** Atacar, Habilidade (custa MP), Defender ou Fugir. As habilidades abrem em lista: as técnicas da vocação e as magias que a pessoa aprendeu.
- **Golpes:** o grupo dá **1 golpe** por ataque. Inimigo fraco dá 1; inimigo forte tem 60% de chance de emendar um segundo, cada um com 65% do ATQ. Se o alvo cai, a sequência acaba. `[JÁ EXISTE]` Meta: sequências de 1 a 5 golpes.
- **Meta:** ordem definida pela Velocidade e visível na tela `[PROPOSTA]`.
- Vitória quando todos os inimigos caem; derrota quando o grupo inteiro cai.

### 4.1.1 Ataque com tempo certo

`[JÁ EXISTE]` Vale para Atacar e as habilidades de dano. Um quadrado fecha sobre o alvo em 450 ms e o jogador toca quando ele encosta na moldura.

| Toque | Resultado |
|---|---|
| De 140 ms antes até 120 ms depois | Acerta |
| Fora disso, ou sem tocar | Erra: o inimigo desvia e não leva dano |
| Mais de 300 ms antes | Ignorado, não gasta a tentativa |

- Uma tentativa por ataque. O golpe sai no instante do toque.
- **De perto ou de longe:** Atacar, Golpe Feroz, Lâmina Ardente e Punhalada vão até o inimigo. As magias saem do lugar: a arma se ergue, a força junta na ponta e o dano só entra quando o efeito chega (de 0,24 a 0,32 s).
- **Cada arma tem o seu golpe:** a espada corta na diagonal, a adaga dá dois talhos, a lança estoca, o machado desce de cima, o martelo salta e esmaga, o cajado varre. Movimentos em `src/data/movimento.js`.
- **Cada habilidade tem o seu desenho**, listado em `src/data/habilidades.js` e feito em `src/render/efeitos.js`.
- Habilidade errada gasta o MP e não revela a afinidade do inimigo.
- O contra-ataque é automático e sempre acerta: já foi ganho com o parry.
- Valores em `src/data/golpes.js`; regra em `src/combat/ataque.js`.

### 4.1.2 Elementos

`[JÁ EXISTE]` Inspirado em Shin Megami Tensei. São sete: Físico ⚔️, Fogo 🔥, Gelo ❄️, Raio ⚡, Vento 🌪️, Luz 🌟 e Trevas 🌑.

| Afinidade | Efeito |
|---|---|
| Fraco | 150% do dano e **mais um turno** para quem atacou |
| Resiste | 50% do dano |
| Anula | Nenhum dano |
| Absorve | O inimigo recupera vida |
| Reflete | O dano volta para quem atacou, sem derrubar |

- O turno extra vale uma vez por pessoa em cada rodada.
- Atacar usa o elemento da arma; sem elemento, é físico. Nenhum inimigo anula, absorve ou reflete físico, para nunca travar uma luta.
- O golpe do inimigo também tem elemento. Inimigo não ganha turno extra.
- **Resistência das pessoas**, no estilo de Monster Hunter: um número em % para cada elemento, que soma o da pessoa (uma resistência de +30, ou +20 em físico, e uma fraqueza de −30) com o de **cada peça** de armadura. +30 corta 30% do dano; −30 aumenta 30%. O total fica entre −75 e +75. De +20 para cima a tela diz "Resistiu"; de −20 para baixo, "Fraqueza".
- A lista de habilidades mostra `?` até o jogador acertar aquele elemento naquele inimigo. O que foi descoberto fica salvo, e as fraquezas aparecem ao lado do nome do alvo.
- Valores em `src/data/elementos.js`, `habilidades.js`, `inimigos.js`, `pessoas.js` e `equipamentos.js`; regra em `src/combat/elementos.js`.

### 4.2 Defesa em tempo real

Controle por gestos em qualquer parte da tela, jogável com um dedo. `[JÁ EXISTE]`

| Ação | Gesto | Dificuldade | Resultado |
|---|---|---|---|
| **Esquiva** | Deslizar para baixo | Fácil | Evita o dano |
| **Esquiva perfeita** | Deslizar dentro da janela do parry | Difícil | Evita o dano e avisa que naquele tempo o parry também acerta |
| **Parry** | Toque | Difícil | Evita o dano daquele golpe e dá +3 MP |
| **Contra-ataque** | Automático | Sai na hora, a **cada** parry; esquiva não conta | 100% do ATQ, físico |
| **Pulo** (fase posterior) | Deslizar para cima | Médio | Única defesa contra golpes de área marcados |

O que vale é o instante em que o dedo **encosta** na tela. O movimento depois só decide se foi toque ou deslize.

### 4.3 Janelas de tempo

`T` é o instante do impacto. O jogador deve apertar um pouco antes dele.

O jogo tem **uma dificuldade só**, igual para todos.

| Ação | Janela |
|---|---|
| Parry | de 180 ms antes até 80 ms depois |
| Esquiva | de 360 ms antes até 80 ms depois |

**Regras técnicas obrigatórias**

- Sem gesto, o dano só é resolvido no fim da tolerância (`T + 80 ms`). Se o gesto já aconteceu, o golpe resolve no contato (`T`), para som e faísca baterem com a imagem.
- O acerto é calculado por **tempo em milissegundos**, nunca por contagem de quadros. Um celular a 30 fps e outro a 120 fps devem ter a mesma janela.
- Usar `pointerdown` e o `timeStamp` do evento. `click` só dispara quando o dedo sai da tela.
- Se o dedo ainda está na tela quando a tolerância acaba, conta como toque (parry).
- **Anti-spam:** uma única tentativa por golpe. Errou, leva o golpe.
- Na defesa, não há barra nem indicador de tempo na tela: a leitura vem do inimigo, que se encolhe e salta, e do som.
- Intervalo mínimo entre golpes de uma sequência: 520 ms, para caber a janela da esquiva (360) e a tolerância do golpe anterior (80). Cada golpe tem a sua janela e a sua única tentativa.
- O ajuste de calibração do jogador (seção 9) é somado ao cálculo.

**Animação no momento do gesto** `[JÁ EXISTE]`: a pose começa quando o dedo encosta, acerte ou não. Todo toque levanta a guarda; se o dedo deslizar, a guarda vira esquiva. Só o resultado espera o impacto.

O código está em `src/combat/defesa.js`, com testes em `tests/defesa.test.js`. `[JÁ EXISTE]`

### 4.4 Linguagem dos golpes

Todo golpe tem três fases: **preparação** (pose clara), **ameaça** (brilho e som) e **impacto**.

- A silhueta deve permitir reconhecer o golpe mesmo sem cor.
- Variações permitidas: golpe atrasado, finta, ritmo quebrado, sequência que acelera.
- Uma finta só aparece depois que o jogador já viu a versão simples do golpe.
- Nenhum golpe normal mata um personagem com vida cheia.
- A câmera fica parada atrás do grupo durante a luta toda. `[JÁ EXISTE]`

### 4.5 Sensação do parry

| Elemento | Valor inicial |
|---|---|
| Pausa no impacto (hit stop) | 80 ms |
| Tremor de câmera | leve, 150 ms |
| Faísca e clarão no ponto de contato | sim |
| Som metálico próprio, com pequena variação | sim |
| Vibração | 20 ms |
| Câmera lenta no contra-ataque | 40% por 400 ms |

A pausa e a câmera lenta devem congelar também o relógio do combate, para não estragar o tempo do golpe seguinte.

`[JÁ EXISTE]` Pose de parry (espada ou cajado à frente), pose de esquiva (passo para o centro), faísca, clarão, vibração e som metálico com variação. A pausa atual é de 160 ms. Falta a câmera lenta.

### 4.6 Mana (MP)

`[JÁ EXISTE]` Habilidades custam de 8 a 14 MP. O MP volta de quatro formas:

| Como | Quanto |
|---|---|
| Ataque básico (Atacar) | +3 para quem atacou, se acertar |
| Parry | +3 por golpe aparado |
| Descansar na fogueira | enche o do grupo todo |
| Subir de nível | enche o de quem subiu |

- O contra-ataque não conta como ataque básico: os parries já deram MP.
- O jogo deve ser vencível só com esquiva. O parry é recompensa, não obrigação.

### 4.7 Postura

Barra do inimigo que enche com contra-ataques e certas habilidades. Cheia, ele perde um turno e recebe +30% de dano.

### 4.8 Fórmula de dano

`[JÁ EXISTE]` Hoje o dano é ATQ mais um sorteio de 0 a 5 (habilidade: ATQ × 1,65). Não há defesa nem fraqueza. A fórmula abaixo é a meta `[PROPOSTA]`:

```
dano = max(1, arredondar(ATQ × poder × 100 / (100 + DEF) × multiplicadores))
```

Exemplo: ATQ 20, poder 1,0, DEF 25 → 20 × 100 / 125 = **16**.

Multiplicadores: crítico 1,5; fraqueza 1,3; resistência 0,7; postura quebrada 1,3.

## 5. Personagens

`[JÁ EXISTE]` Herói e Maga, feitos com formas simples em código (o Herói tem 152 triângulos).

| Personagem | Vida | MP | ATQ | Habilidades |
|---|---|---|---|---|
| Herói | 100 | 30 | 22 | Golpe Feroz, Lâmina Ardente |
| Maga | 80 | 45 | 14 | Fagulha |

Cada nível dá +15 de vida, +5 de MP e +4 de ataque.

- `[DECIDIR]` nomes próprios, personalidade e história.
- `[PROPOSTA]` um diferencial de defesa para cada um: parrys seguidos do Herói aumentam o próximo ataque; a esquiva perfeita da Maga guarda carga elemental.
- `[PROPOSTA]` terceiro personagem, uma guardiã que apara no lugar de aliados.

## 6. Inimigos

`[JÁ EXISTE]` Doze inimigos, em grupos de 1 a 3, sempre do mesmo bioma. Cada um tem o seu desenho, a sua força e o seu tempo de golpe:

| Bioma | Inimigo | Vida | ATQ | XP | Ouro | Preparo (ms) | Avanço (ms) |
|---|---|---|---|---|---|---|---|
| Campo | Slime Esmeralda | 48 | 12 | 20 | 2 | 400 | 260 |
| Campo | Slime Cobalto | 58 | 15 | 26 | 4 | 400 | 260 |
| Campo | Slime Rubi | 66 | 18 | 32 | 6 | 400 | 260 |
| Campo | Javali Bravo | 62 | 16 | 28 | 4 | 560 | 200 |
| Deserto | Escorpião Dourado | 64 | 18 | 34 | 6 | 300 | 260 |
| Deserto | Cacto Andante | 84 | 15 | 36 | 6 | 620 | 320 |
| Floresta | Lobo Cinzento | 62 | 20 | 36 | 6 | 280 | 220 |
| Floresta | Cogumelo Pulão | 78 | 16 | 36 | 6 | 480 | 380 |
| Gelo | Pinguim Bravo | 72 | 21 | 42 | 8 | 360 | 240 |
| Gelo | Golem de Gelo | 120 | 24 | 58 | 10 | 760 | 340 |
| Vulcão | Morcego de Brasa | 66 | 25 | 50 | 8 | 260 | 300 |
| Vulcão | Siri de Magma | 110 | 23 | 56 | 10 | 520 | 280 |

- Preparo é o tempo em que o inimigo se encolhe; avanço, do salto ao impacto. Preparo longo castiga quem toca cedo; preparo curto pede reflexo.
- Campo é o bioma mais fácil; gelo e vulcão são os mais fortes.
- Cacto, Lobo, Pinguim, Golem, Morcego e Siri podem dar 2 golpes, cada um no seu ritmo (`ritmo`, em `src/data/inimigos.js`): o Lobo emenda rápido, o Golem demora. Os outros dão 1. `[JÁ EXISTE]`
- `[PROPOSTA]` Um golpe especial para cada bioma.

Depois: mais inimigos por bioma e um chefe com 2 fases que junta tudo.

### Golpes definidos em dados

O tempo mora no arquivo de dados, não no código. Assim dá para ajustar sem mexer na lógica. Hoje cada inimigo tem `preparoMs`, `avancoMs` e `ritmo` em `src/data/inimigos.js`. Formato previsto para sequências:

```json
{
  "id": "lobo_mordida_dupla",
  "animacao": "bite_double",
  "poder": 0.8,
  "golpes": [
    { "ameacaMs": 500, "impactoMs": 900, "defesas": ["parry", "esquiva"] },
    { "ameacaMs": 1150, "impactoMs": 1450, "defesas": ["parry", "esquiva"] }
  ]
}
```

## 7. Progressão e economia

- Experiência por batalha; nível máximo 20 na versão 1.0 `[PROPOSTA]`.
- Cada personagem tem de 6 a 8 habilidades e equipa 4.
- Equipamentos: arma, cabeça, tronco, braços e pernas, comprados no ferreiro (ver abaixo). `[JÁ EXISTE]`
- `[PROPOSTA]` 2 amuletos, além do equipamento. Amuletos mudam o estilo de jogo (ex.: "parry cura 5% da vida").
- Uma única moeda, ganha jogando.
- Ouro: vem dos inimigos vencidos (seção 6), de 2 a 10 por inimigo, e dos baús (seção 8). Fugir não dá ouro. `[JÁ EXISTE]`
- O ouro serve para comprar equipamento, recrutar e aprender magia. `[JÁ EXISTE]`
- **Mochila** `[JÁ EXISTE]`: **cada pessoa tem a sua**, com itens e equipamentos juntos, e ela se usa fora da batalha. O Herói começa com 2 Ervas Verdes (40 de vida) e 1 Pena Dourada (levanta quem caiu, com metade da vida); a Maga, com 1 Erva e 2 Gotas Azuis (20 de MP). Quem é recrutado chega sem nada.
- Cada inimigo vencido pode deixar um item: 20% Erva, 12% Gota, 3% Pena. Item que não faria efeito não é gasto, e perder uma batalha não tira itens. O item vai para a mochila do primeiro do grupo. Os números ficam em `src/data/itens.js`.
- **Inventário no estilo de Morrowind** `[JÁ EXISTE]`: a pessoa aparece em 3D, com o que veste ao lado, e a grade da mochila embaixo.
  - Arrastar um ícone até a pessoa equipa ou usa; até o nome de outra pessoa, passa 1; do corpo de volta à grade, tira.
  - Tudo também funciona com toques: a descrição traz os botões Usar em, Equipar, Passar e Descartar (que pede confirmação).
  - Cada um só equipa o que está na própria mochila. Um item pode ser usado em qualquer pessoa do grupo.
  - Quem fica em Pedra Clara guarda consigo o que carrega. No ferreiro, escolhe-se para quem é a compra.
- `[DECIDIR]` Usar itens também na batalha, gastando o turno.
- Evolução ajuda, mas não substitui habilidade: evitar exigir repetição de batalhas.

### Guildas e missões `[JÁ EXISTE]`

| Guilda | Sede | Mestre | Vantagem a partir de 2 missões |
|---|---|---|---|
| Guerreiros | Pedra Clara | Brunilda | 20% de desconto no ferreiro |
| Magos | Pedra Clara | Aldemar | 20% de desconto com os professores |
| Ladrões | Areal | Vésper | 20% a mais de ouro dos inimigos |

- Dá para entrar nas três, sem custo. Cada uma tem 4 missões, uma por vez, e cada missão entregue sobe um posto: Novato, Membro, Veterano, Oficial, Campeão.
- Cada vila, e também o Areal, tem uma pessoa com um pedido, sem precisar de guilda: Cida (Ribeira), Jonas (Pinhal), Farid (Areal), Íris (Vila Branca) e Tobias (Vila da Brasa). São 17 missões ao todo.
- Quem tem missão mostra um `!` na cabeça: amarelo para missão nova, verde para receber o prêmio.
- O jogo avisa quando uma missão fica pronta. O prêmio (ouro e itens) se recebe com quem pediu; os itens vão para a mochila do primeiro do grupo.
- Vencer inimigos, parry, esquiva, fraqueza e guardião contam só depois de aceitar. Lugares visitados, baús abertos e magias aprendidas valem mesmo se vieram antes.
- A aba Missões, na Mochila, mostra o andamento e os postos. Os lugares das missões aceitas ganham uma estrela no mapa grande.
- A sala de testes não conta. Dados em `src/data/guildas.js` e `src/data/missoes.js`.

### Pessoas, equipamento e recrutamento `[JÁ EXISTE]`

Grupo, recrutas e NPCs usam **o mesmo formato de dados** (`src/data/pessoas.js`): aparência, equipamento e, para quem luta, vocação e atributos de base. Um só código monta o modelo de todos (`src/render/pessoas.js`).

- **Aparência** (`src/data/aparencia.js`): pele, cabelo e cor, rosto, roupa e cor, costas, cor da capa e do chapéu, mostrar ou esconder o chapéu. Também dá para trocar o nome. O jogo novo começa criando o Herói; depois, muda-se tudo na aba Aparência do inventário.
- **Corpo padrão:** as medidas são iguais para todos. Roupa, armadura, cabelo e arma vão por cima.
- **Equipamento** (`src/data/equipamentos.js`): arma, cabeça, tronco, braços e pernas. Soma ATQ, vida e MP e aparece no modelo. Qualquer pessoa usa qualquer peça. A arma se troca, mas não se tira.
- **Tipos de armadura:** cada um cobre o corpo todo, e as peças se misturam. Toda armadura à venda tem um ponto fraco.

| Tipo | Segura | Piora |
|---|---|---|
| Couro | Raio | Fogo |
| Runas | Gelo e trevas | Físico |
| Ferro | Físico e fogo | Raio |
| Ouro | Trevas e luz | Gelo |

- **Arma na bainha:** fica nas costas (a adaga, na cintura) e só vai para a mão no ataque, no parry e no contra-ataque. Ao equipar uma arma, ela aparece na mão por um instante.
- **Vocações:** Combate (Golpe Feroz e Lâmina Ardente), Astúcia (Punhalada, ATQ × 2,1), Magia e Cura (sem técnica própria). Todas podem Defender e Fugir.
- **Atributos** saem sempre da mesma conta: base da pessoa + nível + equipamento.
- **Rosa** recruta e troca quem vai no grupo. **Tião** vende equipamento. Os dois ficam em Pedra Clara.
- Recrutas: Bento (8 💰), Téo (14), Iara (18) e Nina (24). Chegam no nível do Herói.
- O grupo tem até **3** pessoas; o Herói nunca sai. Os outros esperam em Pedra Clara, ganham a mesma experiência e são curados no descanso.
- No modo de testes não dá para comprar, recrutar nem mudar ninguém.

### Professores de magia `[JÁ EXISTE]`

Como em Morrowind, magia se aprende pagando a um professor, e **qualquer pessoa aprende qualquer magia**. O limite é o MP de cada um. A magia fica só com quem aprendeu, para sempre.

| Professor | Onde | Ensina (ouro) |
|---|---|---|
| Anselmo | Pedra Clara | Fagulha (12), Cura (12) |
| Samira | Areal | Rajada (20), Clarão (25) |
| Dalva | Pinhal | Brisa (25), Cura Maior (50) |
| Olavo | Vila Branca | Geada (30) |
| Ravena | Vila da Brasa | Raio (40), Sombra (30) |

- Já chegam sabendo uma: Maga (Fagulha), Nina (Raio) e Iara (Cura Maior). Os outros não sabem nenhuma.
- Lâmina Ardente, Golpe Feroz e Punhalada são técnicas da vocação, não magia: não se ensinam.
- Jogo salvo antes desta regra mantém as magias que cada um já tinha.
- Dados em `src/data/pessoas.js` e `habilidades.js`; regra em `src/core/magias.js`.

### Descanso e derrota `[JÁ EXISTE]`

**Descansar:** há uma fogueira em cada bioma. Perto dela aparece o botão Descansar. Ficam na praça de uma cidade ou vila; a do campo, em Pedra Clara, ao lado do ponto inicial.

- Enche vida e MP do grupo todo, inclusive de quem caiu.
- Todos os inimigos vencidos reaparecem. É o preço do descanso.
- A fogueira vira o último descanso do grupo.

**Perder:** quando o grupo inteiro cai, ele acorda ao lado do último descanso.

- Vida cheia. O MP fica como estava.
- Perde 20% do ouro, arredondando para baixo: com menos de 5, não perde nenhum.
- Os inimigos vencidos continuam vencidos: só o descanso os traz de volta.

Antes do primeiro descanso, vale a fogueira de Pedra Clara. Nos dois casos, os inimigos que perseguiam o grupo voltam ao lugar de origem, e nenhum nasce perto de uma fogueira. O chão em volta delas é plano.

Os números ficam em `src/data/descanso.js` e as regras em `src/combat/descanso.js`.

## 8. Mundo e história

`[DECIDIR]` Este é o maior espaço em branco. Para fechar, responda:

1. O que aconteceu com a cidade?
2. O que o protagonista quer, e o que perde se falhar?
3. Quem é o antagonista e por que ele acha que está certo?
4. Por que os personagens aparam golpes? O parry pode ter um motivo no mundo.
5. Qual emoção deve ficar no final?

**Tamanho da versão 1.0** `[PROPOSTA]`: 1 cidade, 3 áreas, 3 personagens, 10 a 12 inimigos, 3 chefes, 3 a 5 horas.

**Exploração** `[JÁ EXISTE]`: uma ilha dentro de um quadrado de 375 × 375, cercada de mar até o horizonte, com curvatura ("rolling log"). O mundo não se repete: o mar é o limite. Tem campo no centro e no sul, floresta a oeste, deserto a sudeste, gelo a nordeste e vulcão a noroeste. Serras seguem as divisas entre os biomas, rios descem até o mar e estradas ligam os lugares habitados. O minimapa mostra os arredores do grupo; o mapa-múndi, a ilha toda. Essa curvatura é uma boa marca visual do jogo.

**Cidades, vilas e sítios** `[JÁ EXISTE]`

| Lugar | Tipo | Bioma | Quem está lá |
|---|---|---|---|
| Pedra Clara | Cidade com muralha | Campo, no centro | Começo do jogo: fogueira, Rosa, Tião, Anselmo e os recrutas |
| Areal | Cidade com muralha e oásis | Deserto | Fogueira e Samira |
| Ribeira | Vila | Campo, no sul | Ninguém, por enquanto |
| Pinhal | Vila | Floresta | Fogueira e Dalva |
| Vila Branca | Vila | Gelo | Fogueira e Olavo |
| Vila da Brasa | Vila | Vulcão | Fogueira e Ravena |

- Há ainda 11 sítios, com uma casa cada, espalhados pelos cinco biomas.
- Construções: casa, sobrado, torre, poço e banca, com material próprio de cada bioma. Bloqueiam a passagem.
- Quando uma casa ficaria na frente do grupo, ela abre um furo redondo em volta dele. A câmera não se mexe por causa disso.
- Oito estradas ligam os lugares, com pontes sobre água e lava. Têm subidas suaves e dá para percorrê-las inteiras.
- O mapa grande mostra o nome das cidades e vilas; na Mochila, o nome do lugar aparece no lugar do bioma.
- As plantas são desenhadas com letras em `src/data/lugares.js`: mudar uma cidade é mudar o texto.

**Lado de dentro** `[JÁ EXISTE]`: toda casa, sobrado, torre, farol e moinho tem interior. Andar contra a porta entra; andar para baixo no tapete claro sai.

- São 76 construções com interior mobiliado, sem inimigos. Três delas são sedes de guilda, com o mestre dentro (seção 7); as outras são só de cenário.
- O interior é uma grade à parte, longe da ilha: andar, lutar e salvar funcionam igual lá dentro.
- As paredes do lado sul são baixas, e a câmera é a mesma da ilha. O minimapa mostra o recinto inteiro.
- Plantas em letras em `src/data/interiores.js`.

**Cavernas e masmorras** `[JÁ EXISTE]`

| Lugar | Tipo | Bioma | Baú do guardião |
|---|---|---|---|
| Gruta do Riacho | Caverna | Campo | 15 de ouro, Luvas de Couro |
| Toca das Raízes | Caverna | Floresta | 20 de ouro, Capuz de Runas |
| Caverna do Escorpião | Caverna | Deserto | 25 de ouro, Botas de Couro |
| Caverna de Cristal | Caverna | Gelo | 30 de ouro, Pena, Mangas de Runas |
| Fenda de Brasa | Caverna | Vulcão | 35 de ouro, Manoplas de Ferro |
| Cripta dos Esquecidos | Masmorra | Floresta | 40 de ouro, Manto de Runas |
| Templo do Sol | Masmorra | Deserto | 45 de ouro, Coroa |
| Forja Antiga | Masmorra | Vulcão | 60 de ouro, Espada de Cristal |

- Usam os inimigos do bioma. O **guardião** é o mais forte dele e luta sempre em trio.
- Lá dentro ninguém vê, persegue nem ataca através da parede. Vencidos, voltam com o descanso.
- Perder leva o grupo à última fogueira, como na ilha.

**Pontos de interesse** `[JÁ EXISTE]`: 11, cada um com um baú: Moinho Velho, Círculo de Pedras e Farol do Sul (campo); Árvore Anciã e Cemitério Esquecido (floresta); Ossada Gigante e Ruínas do Sol (deserto); Jardim de Cristais e Navio Preso no Gelo (gelo); Altar de Obsidiana e Vigia Caída (vulcão).

- No mapa grande, cavernas, masmorras e pontos de interesse aparecem como `?` até o grupo passar por eles.
- São 28 baús ao todo. Cada um se abre uma vez por jogo; o conteúdo vai para a mochila do primeiro do grupo.

**Onde ficam os inimigos** `[JÁ EXISTE]`: 64 na ilha, 16 no campo e 12 em cada outro bioma.

- Dentro de cada bioma, os mais fracos nascem perto das casas e os mais fortes, longe.
- Nascem a mais de 10 passos das casas e 8 das estradas. Como percebem o grupo a 7,5, quem segue pela estrada viaja em paz.
- Nenhum entra em cidade, vila ou sítio, nem perseguindo o grupo.
- Regra em `src/world/ninhos.js`; quantidades e distâncias em `src/data/inimigos.js`.

**Relevo em blocos** `[JÁ EXISTE]`: o mundo é uma grade de 160 × 160 blocos com níveis de altura, no estilo dos RPGs táticos.

| Terreno | Níveis | Regra |
|---|---|---|
| Chão | 0 a 4 | Anda. Em algumas regiões os desníveis são rampas; em outras, degraus ou platôs |
| Rio | um abaixo da margem | Anda, 15% mais devagar |
| Mar | -1 a -4, com degraus no fundo | Bloqueia |
| Montanha | 6 ou mais | Bloqueia |

- Desnível de 1 bloco: o grupo sobe e desce sozinho, com um pulinho. De 2 ou mais é paredão: precisa dar a volta.
- Os inimigos seguem as mesmas regras. Ninguém ataca, embosca ou coleta através de um paredão.
- Inimigos só nascem onde se chega a pé.
- As cidades, as vilas e os sítios são planos, e o terreno em volta se ajusta aos poucos.
- A câmera sobe sozinha quando um bloco esconderia o grupo.
- Gelo: rios e lagos congelam e viram caminho. Vulcão: viram lava, que bloqueia a passagem, com trechos endurecidos para atravessar. A montanha com cratera também bloqueia.
- Os biomas mudam só o cenário e a passagem. Lava não tira vida e gelo não escorrega.
- Cada bioma tem a sua planta (`src/data/biomas.js`), sempre nos mesmos lugares. São só visuais: não bloqueiam a passagem.
- Atmosfera: a cor do bioma toma o céu e o que está longe, que vira silhueta em camadas. Em terra cobre no máximo 84%, e o ar é sempre mais escuro que o céu, para a silhueta nunca sumir. A cor muda aos poucos ao trocar de bioma.
- A curvatura padrão é 0,0035, com o horizonte a cerca de 47 unidades; objetos altos aparecem além dele.
- O terreno é uma peça única, sempre desenhada inteira, para nenhum pedaço sumir.
- A batalha ainda acontece em chão plano, e a altura não muda o dano.

**Sala de testes** `[JÁ EXISTE]`: ferramenta de desenvolvimento, na barra Configurações → Sala de testes. É uma ilhota fora do alcance a pé e escondida no mapa.

- Tem um inimigo de cada, parado até o grupo encostar ou atacar, e faixas dos cinco biomas com rampa, degrau, paredão, montanha e água, lava ou gelo.
- Uma ficha mostra os números do inimigo próximo e do chão. O painel cura, sobe nível, escolhe quantos inimigos vêm, impede o grupo de cair e leva a cada bioma.
- Nada do que acontece nos testes vale no jogo: ao sair, nível, vida, ouro, inimigos e posição voltam ao que eram.
- A planta da sala fica em `src/data/salaDeTestes.js`. `[DECIDIR]` Esconder o botão na versão da loja.

Para a 1.0, este é o **único** mapa grande. A cidade e as três áreas ficam dentro dele, uma por bioma `[PROPOSTA]`.

## 9. Interface e controles

- Orientação: em pé, jogável com uma mão `[PROPOSTA]`. O protótipo já foi desenhado assim; deitado também funciona.
- Mapa: joystick que aparece onde o dedo toca, toque rápido ataca, pinça dá zoom, tocar no minimapa abre o mapa grande. `[JÁ EXISTE]`
- Vida, MP, XP, nível, resistências, ouro e bioma ficam na Mochila, na barra de baixo. O botão mostra a vida de cada um em miniatura. `[JÁ EXISTE]`
- **Mira:** a até 6 passos de um inimigo que dá para alcançar, o Herói passa a olhar para ele, mesmo andando para outro lado, e um losango vermelho marca o alvo. Solta a 7,5 passos ou quando outro chega bem mais perto. Números em `src/data/movimento.js`. `[JÁ EXISTE]`
- A interface não usa cantos arredondados; só o joystick é redondo.
- Gestos de defesa não devem começar nas bordas usadas pelo Android.
- Respeitar o recorte da câmera (`env(safe-area-inset-*)`).
- Botão Voltar do Android: abre a pausa, nunca fecha o jogo direto.
- App em segundo plano: pausa imediata, com contagem ao voltar para o combate. `[JÁ EXISTE]`

**Telas:** título, cidade, mapa, combate, grupo/equipamento, vitória, derrota, opções, calibração, créditos.

### Calibração de atraso

O som pode sair atrasado no Android, principalmente com fone Bluetooth. O jogo precisa de:

1. Tela em que o jogador toca no ritmo de um pulso visual e outra com pulso sonoro.
2. Ajuste manual de -200 a +200 ms.
3. **Sinal visual completo em todos os golpes.** O som ajuda, mas nunca é a única pista.

### Acessibilidade

- Calibração de atraso, para o tempo ser igual em qualquer aparelho.
- Desligar tremor, clarões e vibração separadamente.
- Tamanho de texto ajustável; nada comunicado só por cor.
- Opção de defesa com um botão só.

## 10. Arte e som

- Estilo: low poly de blocos, cores vivas e chão quadriculado. `[JÁ EXISTE]`
- Modelos feitos em código, com meta de até 256 triângulos por personagem. Dispensa programa 3D e computador, o que resolve a maior dificuldade do projeto.
- `.glb` só se um chefe pedir algo que o código não consiga fazer bem.
- Batalha: cortina de blocos na entrada e na saída, inimigos caem do alto, o grupo entra correndo e pula na vitória. Subir de nível tem quadro próprio com os ganhos; um toque pula. `[JÁ EXISTE]`
- Andar: o Herói dá passos e os dois se inclinam na corrida. `[JÁ EXISTE]`
- Ataque: preparo, golpe com rastro na cor do elemento, estilhaços e tranco em quem apanha. Na vitória, moedas saltam de onde cada inimigo caiu e voam até o grupo. `[JÁ EXISTE]`
- Falta: animação de cair.
- Som provisório `[JÁ EXISTE]`: 26 efeitos, 1 música de exploração e 1 de batalha, gerados por código, sem nenhum arquivo. Música e sons desligam separadamente na barra Configurações.
- Falta: trilha e efeitos definitivos.
- Animações mínimas por inimigo: parado, cada ataque, dano, postura quebrada, morte.
- Som: 1 música da cidade, 1 de exploração, 2 de combate, 1 de chefe. O som do parry merece mais capricho que todos os outros.
- Todo arquivo externo entra em `CREDITS.md` com autor, link e licença, **no dia em que for adicionado**.

## 11. Técnica

### Estrutura

```
index.html
src/
  main.js      cena, batalha, controles e loop (ainda grande: dividir aos poucos)
  combat/      regras puras: defesa, dano, XP, descanso
  core/        relógio do jogo e leitura das músicas
  data/        inimigos, grupo, descanso e músicas
  audio/       efeitos e música gerados por código
  render/      modelos, poses de defesa e curvatura do mundo, terreno, plantas e atmosfera
  world/       terreno: níveis, rampas, passagem, triângulos dos blocos, plantas e curvatura
vendor/        Three.js r128 guardado no projeto
tests/
legacy/        protótipo original do Gemini, sem alterações
```

Sem Vite por enquanto: o jogo roda direto no GitHub Pages, sem compilar nada. Atualizar o Three.js fica para quando houver motivo, porque versões novas mudam cores, luzes e a curvatura do mundo.

**Regra principal:** `combat/` não importa Three.js. As regras ficam testáveis sem celular e sem tela, o que reduz muito os bugs quando a IA altera o código.

### Metas de desempenho (celular intermediário)

| Item | Meta |
|---|---|
| Quadros por segundo | 60, com opção de 30 (no celular do dono: 90 no mapa, mínimo de 89, na v0.13) |
| Chamadas de desenho | até 100 (hoje: até 28 em pé e 47 deitado, no navegador de teste) |
| Triângulos em cena | até 100 mil (hoje: até 14 mil em pé e 37 mil deitado) |
| Resolução (`pixelRatio`) | limitada a 1,5; 2 no modo alto (hoje: automática, de 0,8 a 1,5) |
| Texturas | até 1024 px (hoje: a do mapa tem 1408 × 1280) |
| Primeira carga | até 5 s |
| Download total | até 150 MB |

`[JÁ EXISTE]` Como o jogo fica leve:

- Só vai para a tela o que está na frente da câmera e antes do horizonte (`src/render/recorte.js`). Paredes viradas para o norte não existem, porque a câmera nunca as vê.
- Sombra de borda seca, refeita um quadro sim, um não. Suavizar a borda custava metade do tempo de desenho.
- Resolução automática: baixa aos poucos se o jogo ficar abaixo de 50 quadros por segundo e volta se baixar não ajudar. Em Configurações dá para fixar na alta.
- O medidor mostra FPS atual, mínimo (quadro mais lento) e média dos últimos 10 segundos.

A versão aparece no canto da tela e fica em `src/versao.js`. Subir a cada entrega.

Sombras: uma luz só, ou sombra falsa em círculo. Pós-processamento desligado por padrão. Liberar geometrias, materiais e texturas (`dispose()`) ao trocar de cena.

### Salvamento

- 3 espaços, com salvamento automático após batalha, descanso, item usado, e ao sair do jogo. `[JÁ EXISTE]`
- Nada é salvo no modo de testes, nem no meio de uma batalha: fechar o jogo ali volta para antes dela.
- Todo arquivo leva `versao`, com conversão dos formatos antigos (`src/core/salvamento.js`).
- Inimigos nascem sempre nos mesmos lugares. Se esses lugares mudarem, trocar `MUNDO`: o grupo é mantido e o mundo recomeça.
- No app, usar armazenamento nativo do Capacitor, e não só `localStorage`, que o sistema pode limpar.
- Manter uma cópia de segurança do salvamento anterior, usada quando o atual estraga. `[JÁ EXISTE]`

### Privacidade

Versão 1.0 offline, sem conta, sem anúncios e sem coleta de dados `[PROPOSTA]`. Isso simplifica a política de privacidade e os formulários da loja.

## 12. Monetização

`[DECIDIR]` Sugestão: começo grátis e uma compra única que libera o jogo completo. Combina com JRPG de história e não exige economia artificial.

**Sem loot boxes.** Além da questão de design, o ECA Digital (Lei 15.211/2025) proíbe caixas de recompensa em jogos direcionados a menores ou de provável acesso por eles.

## 13. Riscos

| Risco | Como reduzir |
|---|---|
| Escopo grande demais para uma pessoa | Só criar conteúdo depois que o combate de um inimigo estiver divertido |
| Parry injusto por atraso do aparelho | Calibração, tempo em ms e teste em vários celulares |
| Animações: a parte mais difícil sem computador | Personagens de blocos animados por código, poucos inimigos |
| Código virar um arquivo gigante | Módulos pequenos desde a Fase 0 |
| IA quebrar algo que funcionava | Testes automáticos, mudanças pequenas, um commit por tarefa |
| Perder a chave de assinatura | Cópia em dois lugares fora do repositório |
| Jogo parecido demais com a inspiração | Identidade própria definida na Fase 2 |

## 14. Decisões em aberto

Mais urgente, porque trava o equilíbrio do jogo:

- [x] Como curar e recuperar MP fora da batalha (seções 4.6 e 7)
- [x] O que acontece ao perder (seção 7)
- [x] Quando os inimigos reaparecem (seção 7)
- [x] Em que gastar o ouro: equipamento e recrutamento (seção 7)

Depois:

- [ ] História, protagonista e antagonista (seção 8)
- [ ] Nomes do Herói e da Maga, e se haverá terceiro personagem (seção 5)
- [ ] Onde fica e como é a cidade que dá nome ao jogo (seção 3)
- [ ] Classificação etária pretendida (seção 2)
- [ ] Monetização (seção 12)
- [ ] Nome final: "Town" é genérico e difícil de achar em buscas. Considerar um subtítulo.
