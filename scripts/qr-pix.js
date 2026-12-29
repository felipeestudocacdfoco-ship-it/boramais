// Gera o QR Code do Pix da aba Ajuda e grava em public/index.html (const PIX).
// Uso: node scripts/qr-pix.js "Nome de quem recebe" "Cidade"
// Precisa da biblioteca qrcode, só aqui e não no site: npm i --no-save qrcode
// Segue o Manual de Padrões para Iniciação do Pix (Banco Central): QR estático, sem valor e sem identificador (***).
const fs = require('fs'), path = require('path'), QR = require('qrcode');
const pub = path.join(__dirname, '..', 'public', 'index.html'), html = fs.readFileSync(pub, 'utf8');
const chave = html.match(/const PIX = \{ chave: '([0-9a-f-]{36})'/)[1];
const limpo = (t, max) => { const v = (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); if (!v || v.length > max || /[^A-Za-z0-9 .'-]/.test(v)) throw new Error(`"${t}": use de 1 a ${max} letras`); return v; };
const nome = limpo(process.argv[2], 25), cidade = limpo(process.argv[3], 15);
const c = (id, v) => id + String(v.length).padStart(2, '0') + v;
const crc = (t) => { let r = 0xffff; for (const b of Buffer.from(t)) { r ^= b << 8; for (let i = 0; i < 8; i++) r = (r & 0x8000 ? (r << 1) ^ 0x1021 : r << 1) & 0xffff; } return r.toString(16).toUpperCase().padStart(4, '0'); };
const base = c('00', '01') + c('26', c('00', 'br.gov.bcb.pix') + c('01', chave)) + c('52', '0000') + c('53', '986') + c('58', 'BR') + c('59', nome) + c('60', cidade) + c('62', c('05', '***')) + '6304';
const codigo = base + crc(base), m = QR.create(codigo, { errorCorrectionLevel: 'M' }).modules, borda = 4;
let d = '';
for (let y = 0; y < m.size; y++) for (let x = 0; x < m.size; x++) if (m.get(y, x)) { let n = 1; while (x + n < m.size && m.get(y, x + n)) n++; d += `M${x + borda} ${y + borda + 0.5}h${n}`; x += n; }
fs.writeFileSync(pub, html.replace(/(const PIX = \{ chave: '[^']+', )qr: '[^']*', lado: \d+/, `$1qr: '${d}', lado: ${m.size + borda * 2}`));
console.log(codigo + '\nAgora rode: node scripts/atualizar-csp.mjs');
