# Como publicar o site

Toda mudança na branch `main` vai para produção automaticamente em
boramaisbrasil.com.br. O Netlify publica a pasta `public/`, sem comando de build.

Até 27/12/2026 a publicação era por upload manual. Não use mais esse caminho: o
próximo merge na `main` substituiria o que foi enviado à mão.

## Publicar uma mudança

1. Faça a mudança em outra branch e abra um pull request.
2. Confira os arquivos alterados.
3. Faça o merge. O site atualiza em cerca de um minuto.
4. Faça a conferência abaixo.

Não edite, envie nem apague arquivos direto na `main`.

## Conferir se o site está saudável

- A página inicial abre em boramaisbrasil.com.br.
- O login funciona e os seus dados aparecem.
- O app Android abre.
- No Netlify, em **Deploys**, o último deploy está como **Published**.

## Voltar para a versão anterior

O caminho mais rápido é pelo Netlify:

1. Abra **Deploys** no site `boramais`.
2. Escolha o último deploy que funcionava.
3. Clique em **Publish deploy**.

Depois, desfaça também no GitHub: abra o pull request que causou o problema,
clique em **Revert** e faça o merge. Sem isso, a próxima publicação traz o
problema de volta.

O deploy `6b307e76602e242975efb5c2` (27/12/2026) é a última versão enviada à mão.
Não o apague.

## Se a publicação aparecer como "Skipped"

O site continua na versão anterior. Abra a publicação em **Deploys** e leia o motivo.
Confira também o saldo em **Usage & billing > Credit balance**: cada publicação gasta
15 créditos. Depois de resolver, use **Trigger deploy > Deploy project**.

## Quem tem acesso

O dono do projeto administra o GitHub, o Netlify e o Supabase.
