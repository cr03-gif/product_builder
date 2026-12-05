// 사용법: node scripts/build_html.js <글 폴더> [입력=final.md] [출력=final.html]
// 마크다운(제목, 소제목, 문단, 목록, 인용, 굵게, 이미지)을 네이버 에디터에 복사·붙여넣기 쉬운 HTML로 변환한다.
const fs = require('fs');
const path = require('path');
const [dir, inName = 'final.md', outName = 'final.html'] = process.argv.slice(2);
if (!dir) { console.error('사용법: node scripts/build_html.js <폴더>'); process.exit(1); }
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const lines = fs.readFileSync(path.join(dir, inName), 'utf8').split('\n');
let out = [], list = false, para = [];
const flush = () => { if (para.length) { out.push(`<p>${para.map(inline).join('<br>')}</p>`); para = []; } };
const endList = () => { if (list) { out.push('</ul>'); list = false; } };
for (const l of lines) {
  let m;
  if (!l.trim()) { flush(); endList(); continue; }
  if ((m = l.match(/^(#{1,3})\s+(.*)/))) { flush(); endList(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); continue; }
  if ((m = l.match(/^!\[([^\]]*)\]\(([^)]+)\)/))) { flush(); endList(); out.push(`<p style="text-align:center"><img src="${esc(m[2])}" alt="${esc(m[1])}" style="max-width:100%"></p>`); continue; }
  if ((m = l.match(/^[-*]\s+(.*)/))) { flush(); if (!list) { out.push('<ul>'); list = true; } out.push(`<li>${inline(m[1])}</li>`); continue; }
  if ((m = l.match(/^>\s?(.*)/))) { flush(); endList(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); continue; }
  para.push(l);
}
flush(); endList();
const html = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>블로그 글</title>
<style>body{max-width:720px;margin:40px auto;padding:0 16px;font:16px/1.9 'Noto Sans KR','Noto Sans CJK KR',sans-serif;color:#222}h1{font-size:28px}h2{font-size:22px;margin-top:40px}blockquote{border-left:4px solid #03c75a;margin:16px 0;padding:4px 16px;background:#f6fbf8}</style></head><body>
${out.join('\n')}
</body></html>`;
fs.writeFileSync(path.join(dir, outName), html);
console.log('written', path.join(dir, outName));
