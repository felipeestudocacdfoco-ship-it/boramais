// Gera as páginas que abrem sem login e sem JavaScript: /privacidade, /termos, /excluir-conta e o aviso sem internet.
// A Política e os Termos saem do LEGAL do index.html. Rode de novo sempre que ele mudar: node scripts/paginas-publicas.js
const fs = require('fs'), path = require('path');
const pub = path.join(__dirname, '..', 'public');
const html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
const inicio = html.indexOf('const LEGAL = {'), fim = html.indexOf('\n};', inicio);
if (inicio < 0 || fim < 0) throw new Error('LEGAL não encontrado no index.html');
const LEGAL = new Function('window', 'com', html.slice(inicio, fim + 3) + '\nreturn LEGAL;')({ BMBModulos: true }, (...x) => x);

const seguro = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const texto = (t) => seguro(t).replace(/[\w.+-]+@[\w-]+(\.[a-z]+)+/g, (e) => `<a href="mailto:${e}">${e}</a>`);
const itens = (l) => l.map((i) => (typeof i === 'string' ? `<p>${texto(i)}</p>` : Array.isArray(i) ? `<ul>\n${i.map((x) => `<li>${texto(x)}</li>`).join('\n')}\n</ul>` : `<h2>${texto(i.t)}</h2>`)).join('\n');

const estilo = `:root{--fundo:#f0ebdd;--texto:#17251f;--linha:#17251f33}
@media(prefers-color-scheme:dark){:root{--fundo:#17251f;--texto:#f0ebdd;--linha:#f0ebdd33}}
*{box-sizing:border-box}body{margin:0;background:var(--fundo);color:var(--texto);font:17px/1.6 system-ui,sans-serif;overflow-wrap:break-word}
main{max-width:42rem;margin:0 auto;padding:24px 20px 56px}h1{font-size:1.9rem;line-height:1.15;margin:20px 0}h2{font-size:1.2rem;margin:32px 0 8px}
p{margin:0 0 14px}ul,ol{padding-left:22px;margin:0 0 14px}li{margin-bottom:8px}a{color:inherit;text-underline-offset:3px}
.marca{display:inline-flex;align-items:center;gap:10px;min-height:44px;font-weight:600;text-decoration:none}.marca img{border-radius:8px}
.botao{display:inline-block;padding:13px 20px;border-radius:12px;background:var(--texto);color:var(--fundo);font-weight:600;text-decoration:none}
nav{border-top:1px solid var(--linha);margin-top:40px;padding-top:14px;display:flex;flex-wrap:wrap;gap:4px 20px}nav a{display:inline-flex;align-items:center;min-height:44px}`;
const pagina = (titulo, corpo, { rodape = true, resumo } = {}) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo} | Altiplano</title>
${resumo ? `<meta name="description" content="${resumo}">\n` : ''}<style>
${estilo}
</style>
</head>
<body>
<main>
${rodape ? '<a class="marca" href="/"><img src="/icon-192.png" width="36" height="36" alt="">Altiplano</a>\n' : ''}<h1>${titulo}</h1>
${corpo}
${rodape ? '<nav><a href="/privacidade">Política de Privacidade</a><a href="/termos">Termos de Uso</a><a href="/excluir-conta">Excluir conta</a></nav>\n' : ''}</main>
</body>
</html>
`;
const CONTATO = 'contato.boramaisbrasil@gmail.com';
const excluir = `<p>Esta página é para quem tem conta no Altiplano (boramaisbrasil.com.br) e quer apagar a conta e os dados. Não é preciso ter o aplicativo instalado.</p>
<h2>Apagar agora, pelo site ou pelo aplicativo</h2>
<ol>
<li>Entre na sua conta em <a href="/">boramaisbrasil.com.br</a> ou no aplicativo.</li>
<li>Abra o <strong>Perfil</strong> e toque na engrenagem, em <strong>Configurações</strong>.</li>
<li>Toque em <strong>Excluir Minha Conta</strong>, escreva EXCLUIR e confirme com a sua senha.</li>
</ol>
<p>A conta é apagada na hora e não dá para desfazer.</p>
<h2>Pedir por e-mail</h2>
<p>Se você não consegue entrar, escreva para <a href="mailto:${CONTATO}?subject=Excluir%20minha%20conta">${CONTATO}</a> com o assunto “Excluir minha conta”. Mande a mensagem do mesmo e-mail do cadastro e informe o seu @. Nunca envie a sua senha.</p>
<h2>O que é apagado</h2>
<p>Seu cadastro, perfil, fotos, check-ins, publicações, tarefas, agenda, metas e registros de estudo, treino e corrida.</p>
<h2>O que pode ficar por um tempo</h2>
<ul>
<li>Denúncias: 180 dias, com o texto denunciado.</li>
<li>Registro de ações da equipe de moderação: 1 ano.</li>
<li>O que você compartilhou com um grupo continua nele, sem o seu nome.</li>
<li>Cópias técnicas dos provedores podem levar mais alguns dias para sumir.</li>
</ul>
<h2>Apagar só uma parte</h2>
<p>Dentro do Altiplano, você pode apagar tarefas, compromissos, registros, a bio e a foto de perfil sem excluir a conta. Para outros pedidos sobre os seus dados, escreva para o mesmo e-mail.</p>`;
const semRede = `<p>O Altiplano precisa de internet para abrir. Confira o Wi-Fi ou os dados do celular e tente de novo.</p>
<p><a class="botao" href="/">Tentar de novo</a></p>`;

const grava = (nome, conteudo) => { fs.writeFileSync(path.join(pub, nome), conteudo); console.log(nome); };
grava('privacidade.html', pagina(LEGAL.privacidade.titulo, itens(LEGAL.privacidade.itens), { resumo: 'Como o Altiplano trata os seus dados.' }));
grava('termos.html', pagina(LEGAL.termos.titulo, itens(LEGAL.termos.itens), { resumo: 'Regras de uso do Altiplano.' }));
grava('excluir-conta.html', pagina('Excluir a conta do Altiplano', excluir, { resumo: 'Como apagar a sua conta do Altiplano e os seus dados.' }));
grava('sem-internet.html', pagina('Sem internet', semRede, { rodape: false }));
