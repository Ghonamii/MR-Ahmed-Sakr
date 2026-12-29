// ===== لوحة المدرس: إضافة ومسح =====
import { auth, db, isTeacher, onAuthStateChanged } from './firebase.js';
import { collection, addDoc, deleteDoc, doc, getDocs, query, orderBy, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const msg = document.getElementById('msg');
const $ = id => document.getElementById(id);
const text = id => $(id).value.trim();
const GRADES = { prep1: 'أولى إعدادي', prep2: 'تانية إعدادي', prep3: 'تالتة إعدادي' };
function grade(id) {
  if (!GRADES[$(id).value]) throw new Error('اختار المرحلة');
  return $(id).value;
}

// بيصغّر الصورة عشان تتحفظ جوه قاعدة البيانات (أقل من 1 ميجا)
async function shrink(file) {
  if (!file) return '';
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const c = canvas.getContext('2d');
  c.fillStyle = '#fff';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const data = canvas.toDataURL('image/jpeg', 0.75);
  if (data.length > 900000) throw new Error('الصورة كبيرة جدًا');
  return data;
}

async function list(name) {
  const box = $(name + '-list');
  const snap = await getDocs(query(collection(db, name), orderBy('createdAt', 'desc')));
  box.innerHTML = '';
  snap.forEach(d => {
    const row = document.createElement('p');
    row.textContent = (d.data().title || d.data().text) + ' — ' + (GRADES[d.data().grade] || 'من غير مرحلة') + ' ';
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'opt';
    del.textContent = 'مسح';
    del.onclick = async () => {
      if (del.textContent === 'مسح') return del.textContent = 'اضغط تاني للتأكيد';
      try {
        await deleteDoc(doc(db, name, d.id));
        await list(name);
      } catch (e) { msg.textContent = 'المسح فشل: ' + e.message; }
    };
    row.append(del);
    box.append(row);
  });
}

function form(name, build) {
  const f = $(name + '-form');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const button = f.querySelector('[type=submit]');
    button.disabled = true;
    msg.textContent = 'لحظة...';
    try {
      await addDoc(collection(db, name), { ...await build(), createdAt: serverTimestamp() });
      f.reset();
      msg.textContent = 'اتضاف ✔';
      await list(name);
    } catch (error) {
      msg.textContent = 'حصلت مشكلة: ' + error.message;
    }
    button.disabled = false;
  });
}

form('videos', () => {
  const url = text('v-url');
  if (!/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(url)) throw new Error('حط لينك يوتيوب يبدأ بـ https');
  return { title: text('v-title'), url, grade: grade('v-grade') };
});
form('questions', async () => {
  const level = grade('q-grade');
  const answers = [text('a0'), text('a1'), text('a2')];
  if (!text('q-text') || answers.some(a => !a)) throw new Error('اكتب السؤال والتلات إجابات');
  return { text: text('q-text'), answers, correct: Number($('correct').value), grade: level, image: await shrink($('q-image').files[0]) };
});
form('photos', async () => ({ title: text('p-title'), grade: grade('p-grade'), image: await shrink($('p-image').files[0]) }));

onAuthStateChanged(auth, async user => {
  if (user && await isTeacher(user)) ['videos', 'questions', 'photos'].forEach(list);
});
