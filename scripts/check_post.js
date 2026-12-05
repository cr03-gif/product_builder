// 사용법: node scripts/check_post.js <글 폴더> <메인키워드> [원고파일명=03_draft.md]
// 기계적으로 확인 가능한 항목만 점검한다. 문제가 있으면 종료코드 1.
const fs = require('fs');
const path = require('path');
const [dir, keyword, file = '03_draft.md'] = process.argv.slice(2);
if (!dir || !keyword) { console.error('사용법: node scripts/check_post.js <폴더> <메인키워드> [파일]'); process.exit(1); }
const text = fs.readFileSync(path.join(dir, file), 'utf8');
const lines = text.split('\n');
const results = [];
const add = (ok, name, detail) => results.push({ ok, name, detail });

const title = (lines.find(l => /^#\s+/.test(l)) || '').replace(/^#\s+/, '').trim();
add(title.length >= 15 && title.length <= 40, '제목 길이 15~40자', `${title.length}자: ${title}`);
add(title.includes(keyword), '제목에 메인 키워드', title.indexOf(keyword) === -1 ? '없음' : `위치 ${title.indexOf(keyword)}`);

const body = lines.filter(l => !/^!\[/.test(l) && !/^#\s/.test(l) && !/^(태그|tags?)\s*[:：]/i.test(l)).join('\n');
const chars = body.replace(/\s/g, '').length;
add(chars >= 1500 && chars <= 3500, '본문 공백 제외 1,500~3,500자', `${chars}자`);

const count = (body.match(new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
add(count >= 4 && count <= 10, '메인 키워드 4~10회', `${count}회`);

const h2 = lines.filter(l => /^##\s+/.test(l)).length;
add(h2 >= 4 && h2 <= 7, '소제목(##) 4~7개', `${h2}개`);

const first = (body.split(/\n\s*\n/).find(p => p.trim() && !/^##/.test(p)) || '');
add(first.includes(keyword), '첫 문단에 메인 키워드', first.includes(keyword) ? '있음' : '없음');

const imgs = [...text.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)];
add(imgs.length >= 3, '이미지 3장 이상', `${imgs.length}장`);
const missing = imgs.filter(m => !fs.existsSync(path.join(dir, m[2])));
add(missing.length === 0, '이미지 파일 존재', missing.length ? '없음: ' + missing.map(m => m[2]).join(', ') : '모두 존재');
const noAlt = imgs.filter(m => !m[1].trim());
add(noAlt.length === 0, '이미지 alt 텍스트', noAlt.length ? `${noAlt.length}장 비어 있음` : '모두 있음');

const ph = text.match(/\[작성자 경험 입력[^\]]*\]/g) || [];
add(ph.length === 0, '경험 자리 표시 남음 여부', ph.length ? `${ph.length}개 남음 (사용자가 채워야 함)` : '없음');
const todo = text.match(/TODO|미확인|\[출처 ?\d*\]/g) || [];
add(todo.length === 0, 'TODO/미확인/출처표기 잔여', todo.length ? [...new Set(todo)].join(', ') : '없음');

const tagLine = lines.find(l => /^(태그|tags?)\s*[:：]/i.test(l)) || '';
const tags = tagLine.replace(/^[^:：]*[:：]/, '').split(/[,\s]+/).filter(Boolean);
add(tags.length >= 5 && tags.length <= 10, '태그 5~10개', `${tags.length}개`);

let fail = 0;
for (const r of results) { console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  -  ${r.detail}`); if (!r.ok) fail++; }
console.log(`\n${results.length - fail}/${results.length} 통과`);
process.exit(fail ? 1 : 0);
