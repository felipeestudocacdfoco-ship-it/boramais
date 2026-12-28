# ALTIPLANO

Código do site e app [boramaisbrasil.com.br](https://boramaisbrasil.com.br).

- `public/`: tudo o que vai para o ar. HTML, CSS e JavaScript puros, sem build.
- `public/empresa/`: o modo empresa, com telas próprias. Usa a mesma conta, mas não carrega nada do lado pessoal.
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
navegador bloqueia o script e o app não abre. O mesmo vale para
`public/empresa/index.html`. Para atualizar tudo de uma vez:

```
node scripts/atualizar-csp.mjs
```

## Origem

Os arquivos de `public/` foram baixados do deploy `6b307e76602e242975efb5c2` do
Netlify (27/12/2026), a última versão em produção antes deste repositório.
O `_headers` foi remontado a partir dos cabeçalhos que esse deploy responde.

Nunca coloque senhas ou chaves secretas aqui. A chave `sb_publishable_` do
Supabase que está na página é pública por natureza.
