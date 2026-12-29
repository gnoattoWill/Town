# Notas sobre o protótipo do Gemini

`prototipo-gemini.html` é o arquivo original, sem alterações.

## Aproveitado

Mundo curvo sem bordas, biomas, minimapa, joystick, pinça para zoom, Herói, Maga, slimes, transição de batalha, seleção de alvo, XP e gestos de defesa.

## Corrigido na separação em módulos

| Problema | Correção |
|---|---|
| Parry só contava antes do impacto; toque um pouco atrasado sempre falhava | Dano decidido 50 ms depois do impacto |
| Tempo do parry medido quando o dedo saía da tela | Medido quando o dedo encosta |
| Janela do parry de 220 ms em um golpe de 640 ms: fácil demais | 120 ms antes e 50 ms depois |
| Em pé, a câmera deixava o Herói fora da tela na batalha | Câmera recua e sobe |
| Pausa no impacto não parava a animação do golpe | Relógio único |
| Trocar de app no meio do golpe causava dano na volta | Pausa com contagem |
| Cada batalha vazava memória de vídeo | Modelos e texturas liberados |
| Toque cancelado pelo sistema deixava o herói andando sozinho | Tratamento de `touchcancel` |
| XP sobrando não subia mais de um nível | Repete até acabar |
| Dano saía antes de a espada passar | Espada começa junto com a investida |
| Tailwind e Three.js vinham da internet | Arquivos dentro do projeto |

## Removido

- Botão "Exportar .HTML": salvava a página já em uso, com a tela 3D duplicada. O GitHub guarda o código agora.

## Não alterado, precisa de decisão

Cura e MP fora da batalha, derrota que cura tudo, cristais sem uso, 12 slimes que não voltam, fuga sempre garantida. Ver `GDD.md`, seção 14.
