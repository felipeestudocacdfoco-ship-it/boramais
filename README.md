# ALTIPLANO

Código do site e app [boramaisbrasil.com.br](https://boramaisbrasil.com.br).

- `public/`: tudo o que vai para o ar. HTML, CSS e JavaScript puros, sem build.
- `public/_headers`: cabeçalhos de segurança aplicados pelo Netlify.
- `netlify.toml`: manda o Netlify publicar somente `public/`.

## Como publicar

Toda mudança na branch `main` vai para produção automaticamente. Por isso:

1. Faça a mudança em outra branch e abra um pull request.
2. Confira a prévia que o Netlify cria no pull request.
3. Só então faça o merge.

Não edite nem apague arquivos direto na `main`.

## Atenção ao editar `public/index.html`

O `_headers` lista o hash SHA-256 de cada script embutido na página. Se um
desses scripts mudar, o hash correspondente precisa ser atualizado, ou o
navegador bloqueia o script e o app não abre.

## Imagens da página de entrada

`public/entrada-app.webp` e `public/og.jpg` são feitas a partir da tela Hoje, com
uma pessoa inventada. Se a tela mudar, rode `node scripts/imagens-entrada.js`.

## Origem

Os arquivos de `public/` foram baixados do deploy `6b307e76602e242975efb5c2` do
Netlify (27/12/2026), a última versão em produção antes deste repositório.
O `_headers` foi remontado a partir dos cabeçalhos que esse deploy responde.

Nunca coloque senhas ou chaves secretas aqui. A chave `sb_publishable_` do
Supabase que está na página é pública por natureza.
