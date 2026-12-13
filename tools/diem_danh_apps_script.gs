/**
 * ĐIỂM DANH BẰNG QUIZ – web Ôn tập Nghiên cứu truyền thông
 * Dán toàn bộ file này vào Tiện ích mở rộng > Apps Script của Google Sheet điểm danh.
 * Cách cài: xem hướng dẫn giảng viên nhận kèm file này.
 *
 * Quy tắc: mỗi buổi mở điểm danh từ giờ bắt đầu, trong số phút đặt ở sheet "Lịch học".
 * Sinh viên làm 10 câu ngẫu nhiên; đúng 10/10 mới được ghi "Có mặt", sai thì làm lượt mới.
 * Giờ được tính theo máy chủ Google (giờ Việt Nam), không theo điện thoại sinh viên.
 */

const SITE = 'https://tranngocanhvu2407.github.io/nctt-web/'; // địa chỉ web, dùng để lấy đáp án quiz
const SO_CAU = 10;          // số câu mỗi lượt
const GIA_HAN_GIAY = 15;    // bù độ trễ mạng khi nộp bài sát giờ
const TZ = 'Asia/Ho_Chi_Minh';
const SH_LICH = 'Lịch học', SH_DD = 'Điểm danh', SH_NK = 'Nhật ký';
const DS_CHUONG = ['Chương 1', 'Chương 2', 'Chương 3', 'Chương 4', 'Chương 5A', 'Chương 5B',
  'Chương 1-2', 'Chương 1-3', 'Chương 1-4', 'Chương 1-5', 'Tất cả']; // gợi ý trong ô chọn; vẫn gõ tay được, ví dụ "Chương 2, 3"
const HEAD = {
  [SH_LICH]: ['Lớp', 'Ngày (dd/mm/yyyy)', 'Giờ bắt đầu (hh:mm)', 'Số phút điểm danh', 'Chương ra câu hỏi', 'Ghi chú'],
  [SH_DD]: ['Thời điểm', 'Lớp', 'Ngày học', 'MSSV', 'Họ và tên', 'Số lượt làm', 'Kết quả'],
  [SH_NK]: ['Thời điểm', 'Lớp', 'Ngày học', 'MSSV', 'Họ và tên', 'Lượt', 'Số câu đúng', 'Ghi chú']
};

/* ---------------- Menu trong Google Sheet ---------------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Điểm danh NCTT')
    .addItem('Cài đặt / cập nhật sheet', 'caiDat')
    .addItem('Tạo bảng tổng hợp theo lớp', 'tongHop')
    .addToUi();
}

function caiDat() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(HEAD).forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, HEAD[name].length).setValues([HEAD[name]]).setFontWeight('bold').setBackground('#f3f3f3');
      sh.setFrozenRows(1);
    }
  });
  const lich = ss.getSheetByName(SH_LICH);
  lich.getRange('A:C').setNumberFormat('@');           // giữ ngày, giờ ở dạng chữ để không bị đổi định dạng
  lich.getRange('E:E').setNumberFormat('@');
  lich.getRange('E2:E1000').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(DS_CHUONG, true).setAllowInvalid(true)
    .setHelpText('Chọn chương đã học để ra câu điểm danh. Có thể gõ tay, ví dụ: Chương 2, 3').build());
  if (lich.getRange(1, 5).getDisplayValue() === 'Chương (để trống = tất cả)') lich.getRange(1, 5).setValue('Chương ra câu hỏi');
  [SH_DD, SH_NK].forEach(n => ss.getSheetByName(n).getRange('A:H').setNumberFormat('@')); // MSSV, ngày giữ nguyên dạng chữ
  if (lich.getLastRow() === 1) {
    const today = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy');
    lich.getRange(2, 1, 1, 6).setValues([['NCTT-01', today, '13:00', 30, 'Chương 1', 'Dòng ví dụ: sửa hoặc xóa']]);
  }
  lich.autoResizeColumns(1, 6);
  const s1 = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');
  if (s1 && s1.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(s1);
  CacheService.getScriptCache().remove('cfg');
  SpreadsheetApp.getUi().alert('Đã sẵn sàng 3 sheet: Lịch học, Điểm danh, Nhật ký. Ở cột "Chương ra câu hỏi" của Lịch học, chọn chương đã học cho từng buổi.');
}

/* ---------------- Cổng nhận yêu cầu từ web ---------------- */
function doGet(e) {
  const a = (e && e.parameter && e.parameter.action) || 'config';
  return out(a === 'config' ? safe(config) : { ok: false, msg: 'Yêu cầu không hợp lệ.' });
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, msg: 'Dữ liệu gửi lên không hợp lệ.' }); }
  const fn = { config: config, start: start, submit: submit }[b && b.action];
  return out(fn ? safe(() => fn(b)) : { ok: false, msg: 'Yêu cầu không hợp lệ.' });
}

function safe(fn) {
  try { return fn(); } catch (err) { return { ok: false, msg: 'Máy chủ điểm danh gặp lỗi: ' + err.message }; }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------------- Lịch học ---------------- */
function vnTime(y, m, d, h, mi) { return Date.UTC(y, m - 1, d, h - 7, mi); } // giờ Việt Nam (UTC+7) -> mốc thời gian
function hhmm(t) { return Utilities.formatDate(new Date(t), TZ, 'HH:mm'); }

// "Chương 1", "1-3", "Chương 2, 3", "c1,c2", "5" (= 5A và 5B), "Tất cả" hoặc để trống (= mọi chương)
function parseChuong(txt) {
  let s = String(txt || '').toLowerCase().normalize('NFC')
    .replace(/chương|chuong/g, ' ').replace(/\bch\.?(?=\s*\d)/g, ' ')
    .replace(/\s*(đến|tới|–|—)\s*/g, '-').replace(/\s+và\s+/g, ',').trim();
  if (!s || /tất cả|tat ca|^all$/.test(s)) return [];
  const out = [], add = id => { if (out.indexOf(id) < 0) out.push(id); };
  const one = (d, l) => { if (l) add('c' + d + l); else if (d === '5') { add('c5a'); add('c5b'); } else add('c' + d); };
  s.split(/[,;+&\s]+/).forEach(t => {
    let m;
    if ((m = t.match(/^c?(\d)([ab]?)-c?(\d)([ab]?)$/))) {
      for (let k = +m[1]; k <= +m[3]; k++) one(String(k), k === +m[3] ? m[4] : (k === +m[1] ? m[2] : ''));
    } else if ((m = t.match(/^c?(\d)([ab]?)$/))) one(m[1], m[2]);
  });
  return out.length ? out : ['?'];
}
function nhanChuong(ids) {
  if (!ids.length) return 'Tất cả các chương';
  if (ids[0] === '?') return 'Chương chưa đúng';
  return 'Chương ' + ids.map(i => i.slice(1).toUpperCase()).join(', ');
}

function lich() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH_LICH);
  if (!sh || sh.getLastRow() < 2) return [];
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getDisplayValues();
  const res = [];
  rows.forEach(r => {
    const lop = String(r[0]).trim();
    if (!lop) return;
    let y, m, d, k;
    const ds = String(r[1]).trim();
    if ((k = ds.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/))) { d = +k[1]; m = +k[2]; y = +k[3]; }
    else if ((k = ds.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) { y = +k[1]; m = +k[2]; d = +k[3]; }
    else return;
    const g = String(r[2]).trim().toLowerCase().match(/^(\d{1,2})\s*[:hg]\s*(\d{2})?/);
    if (!g) return;
    const phut = Math.max(1, parseInt(r[3], 10) || 30);
    const startT = vnTime(y, m, d, +g[1], +(g[2] || 0));
    res.push({
      lop: lop,
      ngay: ('0' + d).slice(-2) + '/' + ('0' + m).slice(-2) + '/' + y,
      start: startT,
      end: startT + phut * 60000,
      chuong: parseChuong(r[4])
    });
  });
  return res;
}

function config() {
  const c = CacheService.getScriptCache(), hit = c.get('cfg');
  const now = Date.now();
  let ss;
  if (hit) ss = JSON.parse(hit); else { ss = lich(); c.put('cfg', JSON.stringify(ss), 30); }
  const lops = [...new Set(ss.map(s => s.lop))].sort().map(lop => {
    const mine = ss.filter(s => s.lop === lop);
    const open = mine.find(s => now >= s.start && now < s.end);
    const next = mine.filter(s => s.start > now).sort((a, b) => a.start - b.start)[0];
    return { lop: lop, open: !!open, end: open ? open.end : null, chuong: open ? nhanChuong(open.chuong) : null,
      next: next ? { ngay: next.ngay, gio: hhmm(next.start), chuong: nhanChuong(next.chuong) } : null };
  });
  return { ok: true, now: now, lops: lops };
}

/* ---------------- Ngân hàng đáp án (lấy từ web) ---------------- */
function bank() {
  const c = CacheService.getScriptCache(), hit = c.get('bank2');
  if (hit) return JSON.parse(hit);
  const txt = UrlFetchApp.fetch(SITE + 'diemdanh-bank.json?t=' + Date.now(), { muteHttpExceptions: true }).getContentText();
  const b = JSON.parse(txt);
  c.put('bank2', txt, 600);
  return b;
}

/* ---------------- Bắt đầu một lượt ---------------- */
function start(b) {
  const lop = String(b.lop || '').trim();
  const mssv = String(b.mssv || '').trim().toUpperCase();
  const ten = String(b.ten || '').trim().replace(/\s+/g, ' ');
  if (!/^[A-Z0-9]{6,15}$/.test(mssv)) return { ok: false, msg: 'MSSV chỉ gồm chữ và số, từ 6 đến 15 ký tự.' };
  if (ten.length < 2 || ten.length > 60) return { ok: false, msg: 'Hãy nhập họ và tên.' };
  const now = Date.now();
  const all = lich().filter(s => s.lop === lop);
  if (!all.length) return { ok: false, msg: 'Không tìm thấy lớp ' + lop + ' trong lịch học.' };
  const sess = all.find(s => now >= s.start && now < s.end);
  if (!sess) {
    const today = Utilities.formatDate(new Date(now), TZ, 'dd/MM/yyyy');
    const t = all.filter(s => s.ngay === today).sort((a, b) => a.start - b.start);
    const up = t.find(s => s.start > now), past = t.filter(s => s.end <= now).pop();
    if (up) return { ok: false, msg: 'Chưa đến giờ điểm danh. Lớp ' + lop + ' mở điểm danh lúc ' + hhmm(up.start) + '.' };
    if (past) return { ok: false, msg: 'Đã hết giờ điểm danh của lớp ' + lop + ' (đóng lúc ' + hhmm(past.end) + '). Lượt điểm danh không được ghi nhận.' };
    const nx = all.filter(s => s.start > now).sort((a, b) => a.start - b.start)[0];
    return { ok: false, msg: 'Hôm nay lớp ' + lop + ' không có buổi điểm danh.' + (nx ? ' Buổi tiếp theo: ' + nx.ngay + ' lúc ' + hhmm(nx.start) + '.' : '') };
  }
  const key = lop + '|' + sess.ngay + '|' + sess.start + '|' + mssv;
  const done = daDiemDanh(key, lop, sess.ngay, mssv);
  if (done) return { ok: false, done: true, msg: 'MSSV ' + mssv + ' đã điểm danh buổi ' + sess.ngay + ' lúc ' + done + '.' };

  const bk = bank();
  const chs = sess.chuong.length ? sess.chuong.filter(c => bk[c]) : Object.keys(bk);
  const pool = [];
  chs.forEach(c => bk[c].forEach((_, i) => pool.push(c + ':' + i)));
  if (pool.length < SO_CAU) return { ok: false, msg: 'Lịch học ghi chương chưa đúng (ví dụ: Chương 1, Chương 1-3, Chương 5A). Báo giảng viên kiểm tra.' };
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const ids = pool.slice(0, SO_CAU);

  const cache = CacheService.getScriptCache();
  const lan = (parseInt(cache.get('n|' + key), 10) || 0) + 1;
  cache.put('n|' + key, String(lan), 21600);
  const token = Utilities.getUuid();
  cache.put('t|' + token, JSON.stringify({ key: key, lop: lop, ngay: sess.ngay, mssv: mssv, ten: ten, ids: ids, end: sess.end, lan: lan }), 21600);
  return { ok: true, token: token, ids: ids, end: sess.end, now: now, lan: lan, lop: lop, ngay: sess.ngay, chuong: nhanChuong(sess.chuong) };
}

function daDiemDanh(key, lop, ngay, mssv) {
  const c = CacheService.getScriptCache().get('ok|' + key);
  if (c) return c;
  const sh = SpreadsheetApp.getActive().getSheetByName(SH_DD);
  if (!sh || sh.getLastRow() < 2) return null;
  const v = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues();
  for (let i = v.length - 1; i >= 0; i--) {
    if (v[i][1] === lop && v[i][2] === ngay && String(v[i][3]).toUpperCase() === mssv) return String(v[i][0]).slice(-8, -3) || v[i][0];
  }
  return null;
}

/* ---------------- Nộp bài ---------------- */
function submit(b) {
  const cache = CacheService.getScriptCache();
  const raw = cache.get('t|' + String(b.token || ''));
  if (!raw) return { ok: false, msg: 'Lượt làm này không còn hiệu lực. Bấm "Làm lượt mới" để nhận bộ câu khác.' };
  cache.remove('t|' + b.token);
  const t = JSON.parse(raw), now = Date.now(), bk = bank();
  const ans = Array.isArray(b.ans) ? b.ans : [];
  let dung = 0;
  t.ids.forEach((id, i) => { const p = id.split(':'); if (bk[p[0]] && +ans[i] === bk[p[0]][+p[1]]) dung++; });
  const tong = t.ids.length, at = Utilities.formatDate(new Date(now), TZ, 'dd/MM/yyyy HH:mm:ss');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActive();
    if (now > t.end + GIA_HAN_GIAY * 1000) {
      ss.getSheetByName(SH_NK).appendRow([at, t.lop, t.ngay, t.mssv, t.ten, t.lan, dung + '/' + tong, 'Quá giờ, không ghi nhận']);
      return { ok: true, late: true, score: dung, total: tong, msg: 'Đã quá giờ điểm danh (' + hhmm(t.end) + '). Lượt này không được ghi nhận.' };
    }
    if (dung === tong) {
      const done = daDiemDanh(t.key, t.lop, t.ngay, t.mssv);
      if (!done) {
        ss.getSheetByName(SH_DD).appendRow([at, t.lop, t.ngay, t.mssv, t.ten, t.lan, 'Có mặt']);
        cache.put('ok|' + t.key, hhmm(now), 21600);
      }
      ss.getSheetByName(SH_NK).appendRow([at, t.lop, t.ngay, t.mssv, t.ten, t.lan, dung + '/' + tong, 'Đạt']);
      return { ok: true, pass: true, score: dung, total: tong, at: done || hhmm(now), lop: t.lop, ngay: t.ngay, mssv: t.mssv };
    }
    ss.getSheetByName(SH_NK).appendRow([at, t.lop, t.ngay, t.mssv, t.ten, t.lan, dung + '/' + tong, 'Chưa đạt']);
    return { ok: true, pass: false, score: dung, total: tong, end: t.end, now: now };
  } finally { lock.releaseLock(); }
}

/* ---------------- Bảng tổng hợp theo lớp ---------------- */
function tongHop() {
  const ss = SpreadsheetApp.getActive();
  const ses = lich();
  const dd = ss.getSheetByName(SH_DD);
  const rows = dd && dd.getLastRow() > 1 ? dd.getRange(2, 1, dd.getLastRow() - 1, 5).getDisplayValues() : [];
  const lops = [...new Set(ses.map(s => s.lop))];
  lops.forEach(lop => {
    const days = [...new Set(ses.filter(s => s.lop === lop).sort((a, b) => a.start - b.start).map(s => s.ngay))];
    const sv = {};
    rows.filter(r => r[1] === lop).forEach(r => {
      const m = String(r[3]).toUpperCase();
      sv[m] = sv[m] || { ten: r[4], co: {} };
      sv[m].ten = r[4]; sv[m].co[r[2]] = true;
    });
    const data = [['MSSV', 'Họ và tên'].concat(days, ['Số buổi có mặt'])];
    Object.keys(sv).sort().forEach(m => {
      const co = days.map(d => sv[m].co[d] ? '✓' : '');
      data.push([m, sv[m].ten].concat(co, [co.filter(Boolean).length]));
    });
    const name = 'TH ' + lop;
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    sh.clear();
    sh.getRange(1, 1, data.length, data[0].length).setNumberFormat('@').setValues(data);
    sh.getRange(1, 1, 1, data[0].length).setFontWeight('bold').setBackground('#f3f3f3');
    sh.setFrozenRows(1); sh.setFrozenColumns(2);
  });
  SpreadsheetApp.getUi().alert(lops.length ? 'Đã tạo bảng tổng hợp cho ' + lops.length + ' lớp (các sheet bắt đầu bằng "TH ").' : 'Chưa có lớp nào trong sheet Lịch học.');
}
