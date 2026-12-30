// Gera as páginas que abrem sem login e sem JavaScript (/privacidade, /termos, /regras, /ajuda, /excluir-conta), o aviso sem internet
// e o sitemap.xml. A Política, os Termos e as Regras saem do LEGAL do index.html; a Ajuda, dos ASSUNTOS.
// Rode de novo sempre que um deles mudar: node scripts/paginas-publicas.js
const fs = require('fs'), path = require('path');
const pub = path.join(__dirname, '..', 'public');
const html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
const inicio = html.indexOf('const LEGAL = {'), fim = html.indexOf('\n};', inicio);
if (inicio < 0 || fim < 0) throw new Error('LEGAL não encontrado no index.html');
const LEGAL = new Function('window', 'com', html.slice(inicio, fim + 3) + '\nreturn LEGAL;')({ BMBModulos: true }, (...x) => x);

const iniD = html.indexOf('const ASSUNTOS = () => ['), fimD = html.indexOf('\n];', iniD);
if (iniD < 0 || fimD < 0) throw new Error('ASSUNTOS não encontrado no index.html');
// a Ajuda de quem não entrou. Se os ASSUNTOS passarem a usar outro nome do app, o erro aparece aqui
const ASSUNTOS = new Function('eu', 'temNoticias', html.slice(iniD, fimD + 3) + '\nreturn ASSUNTOS();')(null, () => false)
  // 'se:x' marca o que depende da conta ou do servidor: fora da página pública
  .map(([id, titulo, lista]) => [id, titulo, lista.filter((q) => !q.some((x) => typeof x === 'string' && x.startsWith('se:')))]).filter(([, , lista]) => lista.length);

const SITE = 'https://boramaisbrasil.com.br';
const seguro = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const texto = (t) => seguro(t).replace(/[\w.+-]+@[\w-]+(\.[a-z]+)+/g, (e) => `<a href="mailto:${e}">${e}</a>`);
const itens = (l) => l.map((i) => (typeof i === 'string' ? `<p>${texto(i)}</p>` : Array.isArray(i) ? `<ul>\n${i.map((x) => `<li>${texto(x)}</li>`).join('\n')}\n</ul>` : `<h2>${texto(i.t)}</h2>`)).join('\n');

const estilo = `:root{--fundo:#eff3f1;--texto:#101a16;--linha:#101a1633;--verde:#0f4a36;--sobre:#fff}
@media(prefers-color-scheme:dark){:root{--fundo:#0b1310;--texto:#eef3f0;--linha:#eef3f033;--verde:#8fd3b5;--sobre:#0b1310}}
*{box-sizing:border-box}body{margin:0;background:var(--fundo);color:var(--texto);font:17px/1.6 system-ui,sans-serif;overflow-wrap:break-word}
main{max-width:42rem;margin:0 auto;padding:24px 20px 56px}h1{font-size:1.9rem;line-height:1.15;margin:20px 0}h2{font-size:1.2rem;margin:32px 0 8px}h3{font-size:1rem;margin:20px 0 4px}
p{margin:0 0 14px}ul,ol{padding-left:22px;margin:0 0 14px}li{margin-bottom:8px}a{color:var(--verde);text-underline-offset:3px}
.marca{color:inherit;display:inline-flex;align-items:center;gap:10px;min-height:44px;font-weight:600;text-decoration:none}.marca img{border-radius:8px}
.botao{display:inline-block;padding:13px 20px;border-radius:12px;background:var(--verde);color:var(--sobre);font-weight:600;text-decoration:none}
nav{border-top:1px solid var(--linha);margin-top:40px;padding-top:14px;display:flex;flex-wrap:wrap;gap:4px 20px}nav a{display:inline-flex;align-items:center;min-height:44px}`;
const pagina = (titulo, corpo, { rodape = true, resumo, rota } = {}) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo} | Altiplano</title>
<link rel="icon" href="/icon.svg" type="image/svg+xml">
${rota ? `<meta name="description" content="${resumo}">
<link rel="canonical" href="${SITE}${rota}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Altiplano">
<meta property="og:locale" content="pt_BR">
<meta property="og:url" content="${SITE}${rota}">
<meta property="og:title" content="${titulo} | Altiplano">
<meta property="og:description" content="${resumo}">
<meta property="og:image" content="${SITE}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Altiplano. Sua rotina em um lugar só.">
<meta name="twitter:card" content="summary_large_image">
` : '<meta name="robots" content="noindex">\n'}<style>
${estilo}
</style>
</head>
<body>
<main>
${rodape ? '<a class="marca" href="/"><img src="/icon-192.png" width="36" height="36" alt="">Altiplano</a>\n' : ''}<h1>${titulo}</h1>
${corpo}
${rodape ? '<nav aria-label="Informações"><a href="/ajuda">Ajuda</a><a href="/regras">Regras da Comunidade</a><a href="/privacidade">Política de Privacidade</a><a href="/termos">Termos de Uso</a><a href="/excluir-conta">Excluir conta</a></nav>\n' : ''}</main>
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
<p><a class="botao" href="/">Tentar de novo</a></p>
<div id="registrar"></div>
<script src="/sem-internet.js"></script>`;

const ajuda = `<p>As dúvidas mais comuns sobre o Altiplano. Para usar o app, <a href="/">abra boramaisbrasil.com.br</a>.</p>
${ASSUNTOS.map(([id, assunto, duvidas]) => `<h2 id="${id}">${seguro(assunto)}</h2>\n` + duvidas.filter(Boolean).map(([pergunta, resposta]) => `<h3>${seguro(pergunta)}</h3>\n<p>${texto(resposta)}</p>`).join('\n')).join('\n')}
<h2>Saiba mais</h2>
<p>A <a href="/privacidade">Política de Privacidade</a> explica o que guardamos e quem vê o quê. Para apagar tudo, veja <a href="/excluir-conta">como excluir a conta</a>.</p>
<p>O que pode e o que não pode, como denunciar, bloquear e contestar uma decisão está nas <a href="/regras">Regras da Comunidade</a>.</p>
<h2>Contato</h2>
<p>Dúvida, problema ou pedido sobre os seus dados? Escreva para <a href="mailto:${CONTATO}">${CONTATO}</a>.</p>`;

const grava = (nome, conteudo) => { fs.writeFileSync(path.join(pub, nome), conteudo); console.log(nome); };
grava('privacidade.html', pagina(LEGAL.privacidade.titulo, itens(LEGAL.privacidade.itens), { rota: '/privacidade', resumo: 'O que o Altiplano guarda, para que usa, quem vê cada coisa, por quanto tempo e como pedir ou apagar os seus dados.' }));
grava('termos.html', pagina(LEGAL.termos.titulo, itens(LEGAL.termos.itens), { rota: '/termos', resumo: 'Quem pode usar o Altiplano, como o serviço funciona, o que não pode, como é a moderação e como sair.' }));
grava('regras.html', pagina(LEGAL.regras.titulo, itens(LEGAL.regras.itens), { rota: '/regras', resumo: 'O que é bem-vindo e o que é proibido no Altiplano, como denunciar, bloquear e contestar uma decisão da moderação.' }));
grava('ajuda.html', pagina('Ajuda', ajuda, { rota: '/ajuda', resumo: 'Como usar o Altiplano: conta, agenda, tarefas, estudos, academia, corrida, check-in, grupos, seus dados e contato.' }));
grava('excluir-conta.html', pagina('Excluir a conta do Altiplano', excluir, { rota: '/excluir-conta', resumo: 'Como apagar a sua conta do Altiplano e os seus dados, pelo app ou por e-mail, e o que pode ficar por um tempo.' }));
grava('sem-internet.html', pagina('Sem internet', semRede, { rodape: false }));
grava('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', '/ajuda', '/regras', '/termos', '/privacidade', '/excluir-conta'].map((r) => `  <url><loc>${SITE}${r}</loc></url>`).join('\n')}
</urlset>
`);
