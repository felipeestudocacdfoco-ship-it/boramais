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

## Imagens da página de entrada

`public/entrada-app.webp` e `public/og.jpg` são feitas a partir da tela Hoje, com
uma pessoa inventada. Se a tela mudar, rode `node scripts/imagens-entrada.js`.

## Segurança

Este repositório é público. Nunca coloque aqui senhas, chaves secretas,
relatórios de segurança ou o código do servidor. A chave `sb_publishable_` do
Supabase que está na página é pública por natureza.
