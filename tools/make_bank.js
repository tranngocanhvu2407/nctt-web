// Tạo diemdanh-bank.json (đáp án quiz theo chương) từ index.html cho Apps Script điểm danh chấm bài.
// Chạy trong thư mục gốc dự án mỗi khi quiz thay đổi:  node tools/make_bank.js
const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
const i = js.indexOf('const D='), j = js.indexOf('\nconst R=');
const D = new Function(js.slice(i, j) + ';return D')();
const bank = {};
for (const c of D.chapters) bank[c.id] = c.quiz.map(q => q.a);
fs.writeFileSync('diemdanh-bank.json', JSON.stringify(bank) + '\n');
console.log('diemdanh-bank.json:', Object.entries(bank).map(([k, v]) => k + '=' + v.length).join(' '));
