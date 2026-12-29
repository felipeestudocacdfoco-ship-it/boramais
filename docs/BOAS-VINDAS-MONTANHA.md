# Boas-vindas da montanha

Primeira tela de quem abre o Altiplano pela primeira vez, antes de criar conta. A pessoa escala uma montanha e chega ao cadastro. Aprovada pelo Felipe em 29/12/2026.

## Cenas

| Cena | O que acontece | Como passa |
|---|---|---|
| `abertura` | Montanha inteira à noite, "Começar minha jornada", "Já tenho uma conta", "Pular" | Botão |
| `subida` | 12 gestos: arrastar para cima, "Subir um trecho", seta para cima ou espaço. O céu clareia | Chegar ao topo |
| `parado` | Depois de 4,5 s sem gesto, o escalador vira esqueleto, sobe, escorrega e não chega. Nada é perdido | "Continuar subindo" volta do mesmo ponto |
| `vitoria` | O sol nasce, a pessoa fica de pé e ergue os braços | 8,8 s, ou um toque |
| `fim` | A câmera se afasta e aparece a assinatura | "Começar minha jornada" ou "Já tenho uma conta" |

## Quando aparece

- Só na entrada (`/`, `#/`, `#/mural`), sem sessão e sem nenhuma chave `bmb.` no aparelho. Nunca por cima de link de publicação, convite, planos, ajuda ou volta de e-mail.
- Terminar, pular ou entrar grava `bmb.montanha` no aparelho. Não vai para o servidor: antes do cadastro não existe conta.
- Se `montanha.js` ou `montanha.css` não chegar em 2 s, a página de entrada abre normal e a montanha fica para a próxima vez.
- Rever: Configurações, "Ver a montanha de novo". Nesse modo só há "Fechar" e "Voltar ao Altiplano".
- Não abre dentro de outra página (prévias).

## Desempenho e acessibilidade

- Dois arquivos à parte, cerca de 13 KB comprimidos, baixados só quando ela vai abrir. Canvas 2D, sem imagem e sem biblioteca.
- Aparelho lento: depois de 45 quadros lentos, a nitidez cai e as partículas somem.
- "Reduzir movimento", do aparelho ou do app: as cenas trocam sem animação.
- A página de baixo fica `inert`; Esc pula; os textos são anunciados (`role=status`); alvos de 48 px ou mais.

## Trilha

Sintetizada com Web Audio, original, sem arquivo e sem licença de terceiros. Parte de Ré e Lá, a assinatura de `SOUND-SYSTEM.md`.

| Momento | Som |
|---|---|
| Subida | Vento e base grave; cada gesto dá um golpe e a próxima nota da escala |
| Parado | A base baixa, o vento cresce, Lá, Fá, Ré descendo |
| Vitória | Ré, Lá, Ré na trompa, tambor, acorde de Ré maior e arpejo |
| Fim | Duas notas longas; a base some em cerca de 5 s |

Começa só depois do primeiro toque, segue `bmb.sons` e `bmb.volume`, tem botão de mudo e para ao sair ou com o app fora da tela.

## Proteção do site

`montanha.js` é um arquivo do próprio site, por isso `script-src` em `_headers` tem `'self'`. O carregamento usa `import()`, que não passa por Trusted Types.

## Imagem do link

`og.jpg` é a cena da vitória, sem texto. Refazer: `node scripts/imagens-entrada.js`.

## Não verificado

Celular Android de verdade, app 1.2.0, app da Play Store, iPhone, e como a trilha soa em caixa de celular.
