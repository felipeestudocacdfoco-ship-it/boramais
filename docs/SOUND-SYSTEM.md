# Sons do Altiplano

O som é sempre complementar: quem toca já mostrou algo na tela. Desligar tudo não esconde nada.

## Decisões

| Tema | Escolha | Por quê |
|---|---|---|
| Fonte | Síntese com Web Audio, sem arquivo | Nada para baixar, sem licença de terceiros, sem mudar a proteção do site (CSP) |
| Caráter | Trompa (dente de serra, quadrada e triângulo com filtro) e golpe de tambor | A primeira proposta usava ondas quase puras, sem ataque nem corpo, e soou fraca |
| Assinatura | Ré para lá, uma quinta para cima, com um golpe em cada nota | Aparece em todos os sons em variações. Só o "não salvou" desce |
| Força | "Impacto", escolhida em 29/12/2026 | Medido: de 4 a 11 dB acima da primeira proposta na faixa que o celular toca |
| Graves | O peso fica acima de 450 Hz | Alto-falante de celular quase não toca 80 a 120 Hz. Corte em 70 Hz |
| Teto | `tanh` na saída, no máximo 0,89 (-1 dB) | Sons que se somam não estouram, nem no volume 100% |
| Volume | 0 a 100, começa em 80, curva quadrada | O controle parece regular ao ouvido |

## Catálogo

Todos os sons novos: ataque de 4 ms, saturação `tanh(3x)`, filtro que fecha até o fim da nota. Força antes do volume da pessoa.

| Nome | Quando toca | Notas (Hz) | Duração | Força |
|---|---|---|---|---|
| `toque` | Botão principal (`button.btn.verde`) | 587, golpe em 330 | 50 ms | 0,36 |
| `salvar` | Salvou tarefa, compromisso, ficha, projeto, meta, grupo ou bio; marcou um item da tarefa | 440 | 160 ms | 0,52 |
| `feito` | Check-in, tarefa, projeto, hábito, treino, corrida e estudo concluídos ou registrados | 294, 440, 587 | 490 ms | 0,60 |
| `conquista` | Check-in que sobe de patente | 294, 440, 587 e acorde com 740 | 980 ms | 0,88 |
| `foco_inicio` | Começou um bloco de foco | 147/294/587, depois 220/440/880 | 750 ms | 0,84 |
| `foco_fim` | Acabou o foco | 294, 440, 587, duas vezes | 2,1 s | 1,00 |
| `descanso_fim` | Acabou o intervalo | três golpes e 220/440/880 | 830 ms | 0,84 |
| `erro` | Não salvou por falha da internet ou do servidor | 220/440 para 165/330/659 | 380 ms | 0,56 |
| `lembrete`, `mensagem`, `descanso_treino` | Avisos que já existiam | melodias de antes | igual | igual em 80% |

## Som de fundo da respiração

`Som.ambiente(nome)` devolve `{ parar() }`, ou `null` com os sons desligados ou o app fora da tela. É chiado filtrado que se repete, feito na hora, sem arquivo. Entra em 1,5 s, segue o volume da pessoa e para ao pausar, encerrar ou sair da tela.

| Nome | Como é feito | Plano |
|---|---|---|
| `chuva` | Chiado branco entre 700 e 6.500 Hz | Plus |
| `suave` | Chiado marrom até 900 Hz | Plus |
| `mar` | Chiado marrom até 1.500 Hz, que vai e vem a cada 11 s | Max |
| `vento` | Chiado branco em volta de 520 Hz, que sobe e desce a cada 14 s | Max |

## O que não tem som

- Navegar, abrir links, menu e janelas; passar o dedo entre páginas.
- Cancelar, voltar, fechar e chaves de ligar e desligar.
- Excluir: som reforçaria uma ação destrutiva, e a tela já confirma.
- Campo errado e recusa do servidor (limite, permissão): só a mensagem na tela.
- Enviar mensagem: acontece muitas vezes seguidas.

## Onde está no código

- `Som`, no primeiro script de `public/index.html`: `tocar(nome, depois)`, `configurar({ ligado, volume, acoes })`, `pararTudo()`.
- As ações têm um só ponto de ligação: `chamar()` avisa `Som.acao(nome, args, dados)` quando o servidor confirma e `Som.falhou(nome)` quando a conexão falha. A tabela `ACOES` diz qual chamada tem som. As telas não sabem do som.
- O Pomodoro usa `he()` e `Ga()` no script dos módulos, que agora passam por `Som`. O fim do foco e do intervalo é marcado no relógio do áudio, como antes.
- Depois de mudar o script: `node scripts/atualizar-csp.mjs`.

## Regras

- O áudio só é criado depois do primeiro toque da pessoa.
- No máximo 3 sons de ação por segundo; o mesmo som não se repete em menos de 150 ms.
- Com o app fora da tela, os sons de ação não tocam e o áudio é desligado. **Exceção escolhida pelo dono:** o fim do foco e do intervalo.
- Um som marcado para daqui a minutos vira uma gravação única na memória, em vez de dezenas de osciladores esperando.
- `navigator.audioSession.type = 'ambient'`, onde existe: mistura com a música da pessoa.

## Preferências (só no aparelho, `localStorage`)

| Chave | Valor | Tela |
|---|---|---|
| `bmb.sons` | `nao` desliga tudo | Configurações > Sons |
| `bmb.volume` | 0 a 100; ausente = 80 | Configurações > Sons |
| `bmb.toques` | `nao` desliga botões e ações | Configurações > Sons. É a chave do antigo "Som dos botões": quem desligou continua com ela desligada |
| `bmb.mod.<conta>.avisar` | som de mensagens e lembretes | Notificações |
| `bmb.mod.<conta>.pomoajustes` | som de cada ritmo | Estudos |

## Pomodoro com o app fechado

O Android congela a página pouco depois de ela sair da tela. Por isso o servidor também manda uma notificação, pelo caminho dos avisos de mensagem.

- O aviso leva só a parte que acabou, o número do bloco, os minutos de intervalo, a hora em que a sessão começou e o ritmo. Nunca a matéria.
- `sw.js` não mostra nada com o app na tela, respeita as chaves de som e, se a página escondida já avisou, só atualiza a notificação sem tocar de novo.
- Pode atrasar até cerca de 1 minuto. Só chega a quem ligou as notificações com "Mensagens novas" ativo.
- O som é o da notificação do aparelho. O site não consegue escolher outro.

## Não verificável daqui

Celular de verdade, app Android antigo (1.2.0), app novo da Play Store, iPhone, modo silencioso e som em caixa ou fone. No Android, o modo silencioso costuma calar toques e notificações, mas não a mídia; por isso os sons do app podem sair. Quem quiser silêncio usa a chave geral.
