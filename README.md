# ALTIPLANO

App de rotina, disciplina e bem-estar: [boramaisbrasil.com.br](https://boramaisbrasil.com.br).

## Tecnologias

HTML, CSS e JavaScript puros, com Tailwind via CDN. Supabase para banco, login e
funções de servidor. Netlify para hospedagem. O app Android abre em uma WebView.

## Pastas

- `public/`: tudo o que vai para o ar. Não há etapa de build.
- `public/index.html`: o app inteiro.
- `public/_headers`: cabeçalhos de segurança aplicados pelo Netlify.
- `netlify.toml`: manda o Netlify publicar somente `public/`.
- `docs/DEPLOY.md`: como publicar, conferir e reverter.

Os ícones, as fontes e as paisagens ficam na raiz de `public/` porque o app os
procura nesses endereços.

## Rodar no computador

```
python3 -m http.server 8000 --directory public
```

Depois abra `http://localhost:8000`. Esse servidor simples não aplica o
`_headers`, e o app usa o banco de produção: o que você salvar é real.

## Atenção ao editar `public/index.html`

O `_headers` lista o hash SHA-256 de cada script embutido na página. Se um
desses scripts mudar, o hash correspondente precisa ser atualizado, ou o
navegador bloqueia o script e o app não abre. Rode `node scripts/atualizar-csp.mjs`
para atualizar.

## Testes

O GitHub roda estes testes em cada pull request e na `main` (aba **Actions**).
Para rodar no computador, com Node 22:

```
npm ci --prefix test
cd test && npx playwright install chromium && cd ..
npm test --prefix test
```

- `test/codigo.mjs`: erro de escrita no JavaScript e hash errado no `_headers`.
- `test/avisos.mjs`: texto e destino das notificações do `sw.js`.
- `test/segredos.mjs`: chaves secretas nos arquivos, dentro de `.zip` e no
  histórico. Também recusa banco (`.sql`) e relatórios, que ficam no repositório
  privado.
- `test/telas.mjs`: abre as telas principais em 360 e em 1280 pixels. O banco é de
  mentira: as respostas vêm de `public/previa.json`, com pessoas inventadas.

O `package.json` fica dentro de `test/` de propósito. Na raiz, o Netlify
instalaria os pacotes a cada publicação.

## Imagens da página de entrada

`public/entrada-app.webp` e `public/og.jpg` são feitas a partir da tela Hoje, com
uma pessoa inventada. Se a tela mudar, rode `node scripts/imagens-entrada.js`.

## Segurança

Este repositório é público. Nunca coloque aqui senhas, chaves secretas,
relatórios de segurança ou o código do servidor. A chave `sb_publishable_` do
Supabase que está na página é pública por natureza.
