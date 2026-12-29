# TOWN: Roadmap

Atualizado em 29/12/2026. Acompanha o `GDD.md`.

**Regras do roadmap**

- As fases não têm data; têm **condição de saída**. Só avance quando ela for cumprida.
- Uma tarefa por vez, um commit por tarefa, teste no celular antes da próxima.
- Ideia nova vai para a lista "Depois", no fim do arquivo.

| Fase | Objetivo | Tamanho |
|---|---|---|
| 0 | Base do projeto e link de teste | Pequeno |
| 1 | Parry divertido com 1 inimigo | Médio |
| 2 | Fatia vertical: 15 min com qualidade final | Grande |
| 3 | App Android instalável | Médio |
| 4 | Conteúdo completo | Muito grande |
| 5 | Polimento e beta | Grande |
| 6 | Play Store | Médio |

---

## Fase 0: Base

- [x] Guardar o HTML feito no Gemini em `legacy/`, sem alterar
- [x] Anotar o que funciona e o que precisa mudar (`legacy/NOTAS.md`)
- [x] Fixar o Three.js r128 dentro do projeto e remover os CDNs
- [x] Primeira divisão do código em módulos
- [x] `GDD.md`, `ROADMAP.md`, `README.md`, `CLAUDE.md`, `CREDITS.md` e `.gitignore`
- [x] Testes automáticos das regras de combate
- [x] Medidor de FPS e tempo de toque (Configurações → Medidor de FPS), com mínimo e média
- [x] Enviar tudo para o repositório
- [ ] Ligar o GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root
- [x] Anotar o FPS do seu celular no mapa (90, mínimo 89)
- [ ] Anotar o FPS do seu celular na batalha

**Saída:** você abre um link no celular e vê a versão mais nova, sem instalar nada.

## Fase 1: Protótipo do parry

Nada de história ou menu novo ainda. Só o combate com slimes.

- [x] Relógio único em milissegundos, com pausa e hit stop
- [x] Regras de defesa com testes nos limites exatos e a 30, 60 e 120 fps
- [x] Parry, esquiva, esquiva perfeita, uma tentativa por golpe e contra-ataque
- [x] Aviso de "cedo" ou "tarde" em milissegundos
- [x] Slime se encolhe antes de saltar
- [x] Câmera de batalha que mostra o grupo inteiro com o celular em pé
- [x] Som do parry, do golpe e do aviso (provisórios)
- [x] Músicas provisórias de exploração e batalha
- [x] Animações de parry e esquiva no momento do gesto
- [x] Faísca no ponto de contato
- [x] Terreno em blocos com níveis de altura, rampas, paredões e fundo do mar
- [x] Visão distante sem neblina, com árvores e cactos
- [x] Mundo em forma de ilha, sem repetição nas bordas, e shader de atmosfera
- [x] Biomas de gelo e vulcão, ilha quase 3 vezes maior e atmosfera com a cor do bioma
- [x] Uma fogueira em cada bioma
- [x] Sala de testes com todos os inimigos e tipos de terreno
- [x] Primeiros inimigos próprios de cada bioma (12 no total) e ilha com o dobro da área
- [x] Reduzir os triângulos em cena (de 107 mil para até 37 mil; meta: 100 mil)
- [x] Versão no canto da tela e barra retrátil de configurações
- [x] Animação de começo e fim de batalha e quadro de subir de nível
- [x] Movimento mais rápido e fluido, mira no inimigo próximo e golpe de espada rápido
- [x] Mochila com 3 itens na barra retrátil e mapa em baixa resolução
- [x] Reduzir os desenhos por quadro com o celular deitado (meta: 100)
- [x] Janelas de parry e esquiva mais largas e sem indicador de tempo na tela
- [x] Sequência de 2 golpes para todos, com ritmo próprio por inimigo; contra-ataque só com 2 parries
- [x] Ataque do grupo com tempo certo; se errar, o inimigo desvia
- [x] Regras de descanso: cura, MP, derrota, cristais dos slimes e reaparecimento (GDD, seções 4.6 e 7)
- [x] Decidir em que gastar os cristais: equipamento e recrutamento
- [x] Personalização, equipamento e armas, com os mesmos dados para grupo, recrutas e NPCs
- [x] Guildas de guerreiros, magos e ladrões, com postos e vantagens, e 17 missões
- [x] Interior de todas as casas, 5 cavernas, 3 masmorras com guardião e 11 pontos de interesse com baús
- [x] Mapa novo com 2 cidades, 4 vilas, 11 sítios, estradas e pontes; inimigos redistribuídos por bioma e força
- [x] Magias aprendidas com professores, um em cada fogueira, e câmera parada na batalha
- [x] Golpe próprio de cada arma, efeito próprio de cada habilidade e ouro dos inimigos no lugar dos cristais
- [x] Armadura em quatro peças com resistências que somam e tiram; corpo padrão; arma na bainha; aba Grupo dentro da Mochila
- [x] Inventário por pessoa, com arrastar para equipar, usar, passar e tirar
- [x] Elementos com fraqueza, resistência e turno extra
- [x] Contra-ataque a cada parry, inimigos fortes com até 2 golpes e ataque do grupo com 1
- [x] Mochila em grade com usar, descartar e descrição
- [x] NPC de recrutamento e ferreiro no acampamento
- [ ] Tela de calibração
- [ ] Animação de andar, de levar dano e de cair
- [ ] Tirar a batalha de dentro do `main.js`

**Saída:** 5 pessoas jogam sem explicação, entendem o parry em até 3 minutos e pelo menos 3 pedem para jogar de novo.

**Se não ficou divertido, pare e ajuste aqui.** Mais conteúdo não conserta combate sem graça.

## Fase 2: Fatia vertical

Quinze minutos do jogo como ele será no lançamento.

- [ ] Fechar as decisões em aberto do GDD (seção 14)
- [ ] Acabamento final do Herói, de 1 inimigo e de 1 bioma
- [ ] Pequena parte da cidade, 1 área, 3 inimigos e o Chefe 1
- [ ] Diferencial de defesa do Herói e da Maga; ordem de turnos por velocidade
- [x] Nível, recompensa e equipamento
- [x] Salvamento com versão e cópia de segurança
- [x] Tela inicial com 3 espaços
- [ ] Tutorial jogável
- [ ] Textos em arquivos separados, prontos para tradução
- [ ] Medir desempenho em um celular fraco

**Saída:** o trecho roda dentro das metas do GDD, e você sabe quanto tempo levou para fazer 1 inimigo e 1 cenário. Use esse tempo para recalcular o tamanho da Fase 4.

## Fase 3: App Android

Faça antes do conteúdo, porque problemas de aparelho aparecem aqui.

- [ ] Adicionar Capacitor e escolher o `appId` (**não pode mudar depois de publicar**)
- [ ] Tela cheia, orientação, recorte da câmera e botão Voltar
- [ ] Pausar jogo e som em segundo plano
- [ ] Salvamento nativo
- [ ] Todos os arquivos dentro do app; nada carregado de CDN (já resolvido na Fase 0)
- [ ] Gerar a chave de assinatura e guardar **2 cópias fora do repositório**
- [ ] GitHub Actions gerando APK (teste) e AAB (loja), com a chave em *Secrets*
- [ ] Compilar para Android 16 (API 36) ou superior
- [ ] Repetir os testes de parry dentro do app, com e sem fone Bluetooth
- [ ] Criar a conta de desenvolvedor e verificar a identidade
- [ ] Distribuir pelo teste interno da Play Store

**Saída:** o app instala pela Play Store em 3 celulares diferentes e o parry funciona igual ao navegador.

## Fase 4: Conteúdo

Repita o ciclo por área: inimigos, cenário, chefe, história, equilíbrio, teste.

- [ ] Área 1 (campo) completa
- [ ] Área 2 (deserto) completa e terceiro personagem
- [ ] Área 3 (floresta) completa e final
- [ ] Cidade evoluindo com o progresso
- [ ] Todas as habilidades e amuletos
- [ ] Músicas e sons finais
- [ ] Simulador de batalhas para achar inimigos fortes ou fracos demais

**Saída:** dá para jogar do início aos créditos.

**Plano de corte, nesta ordem:** pulo, amuletos raros, Área 3, terceiro personagem. Nunca corte a qualidade do parry.

## Fase 5: Polimento e beta

- [ ] Congelar: nenhuma função nova
- [ ] Acessibilidade completa
- [ ] Revisar textos e traduzir para inglês
- [ ] Testar em pelo menos 5 aparelhos, incluindo um fraco
- [ ] Testar: ligação recebida, bateria fraca, app fechado no meio da batalha, pouco espaço
- [ ] Sessão de 60 minutos sem travar nem perder desempenho
- [ ] Atualizar por cima de uma versão antiga sem perder o salvamento
- [ ] Conferir a licença de tudo em `CREDITS.md`

**Saída:** nenhum erro que trave o jogo ou apague progresso.

## Fase 6: Play Store

### Preparação

- [ ] Verificar se o nome está livre: loja, busca e marcas no INPI
- [ ] Ícone 512×512, imagem de destaque 1024×500, capturas de tela e vídeo curto
- [ ] Descrição curta e completa em português e inglês
- [ ] Política de privacidade em uma página pública
- [ ] Formulários: segurança dos dados, classificação indicativa, público-alvo, anúncios
- [ ] Se houver venda: perfil de pagamentos e Google Play Billing

### Teste fechado obrigatório

Vale para contas **pessoais** criadas após 13/11/2023.

- [ ] Reunir de 15 a 20 testadores (o mínimo é 12, mas há desistências)
- [ ] Manter pelo menos 12 inscritos por **14 dias seguidos**
- [ ] Pedir que joguem de verdade e registrar o que relataram e o que você corrigiu
- [ ] Pedir acesso à produção e responder ao questionário com detalhes

### Lançamento

- [ ] Conferir de novo a API mínima exigida, que sobe todo ano
- [ ] Liberação gradual: 10%, 50%, 100%
- [ ] Acompanhar falhas e avaliações todos os dias na primeira semana

**Saída:** jogo público.

---

## Rotina de trabalho pelo celular

1. Escolha **uma** tarefa deste arquivo.
2. Peça ao Claude para ler `CLAUDE.md` e o `GDD.md` antes de começar.
3. Diga o resultado esperado e o que **não** pode mudar.
4. Peça os testes junto com o código.
5. Abra o link de teste e jogue.
6. Funcionou: commit e marque a tarefa. Falhou: envie o erro e uma captura, ou volte ao commit anterior.

Modelo de pedido:

```
Leia CLAUDE.md e GDD.md.
Tarefa: [uma tarefa do ROADMAP].
Pronto quando: [resultado que eu consigo ver].
Não altere: [arquivos ou sistemas].
Escreva testes para as regras e rode todos no final.
```

## Prazos externos

| Item | Regra em 29/12/2026 | Fonte |
|---|---|---|
| Versão do Android | Apps novos devem mirar API 36+ | https://support.google.com/googleplay/android-developer/answer/11926878 |
| Teste fechado | 12 testadores por 14 dias seguidos | https://support.google.com/googleplay/android-developer/answer/14151465 |
| APK fora da loja | Verificação de desenvolvedor em vigor no Brasil desde 30/09/2026 | https://developer.android.com/developer-verification |

As regras mudam: confira de novo no início das Fases 3 e 6.

## Depois (fora da 1.0)

- Pulo avançado e golpes especiais em câmera lenta
- Modo só de chefes e Novo Jogo+
- Conquistas e salvamento na nuvem
- Controle Bluetooth
- iOS
