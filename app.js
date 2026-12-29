// ===== قفل الصفحات + القايمة + عرض المحتوى =====
import { auth, db, isTeacher, onAuthStateChanged, signOut } from './firebase.js';
import { collection, getDocs, query, where, doc, getDoc } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const page = document.body.dataset.page; // videos / questions / photos / teacher
const nav = document.querySelector('nav');
const english = () => document.documentElement.lang === 'en';
let items = null;

const add = (parent, tag, text = '') => {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
};
const picture = (card, src, alt) => {
  if (!src || !src.startsWith('data:image/')) return;
  const img = add(card, 'img');
  img.src = src;
  img.alt = alt;
  img.style.maxWidth = '100%';
};

function draw() {
  const list = document.getElementById('list');
  if (!list || !items) return;
  list.innerHTML = '';
  if (!items.length) add(list, 'p', english() ? 'Nothing here yet.' : 'لسه مفيش حاجة هنا.');
  items.forEach(item => {
    const card = add(list, 'article');
    add(card, 'h3', item.title || item.text);
    picture(card, item.image, item.title || item.text);
    if (page === 'videos' && item.url.startsWith('https://')) {
      const a = add(card, 'a', english() ? 'Watch' : 'شاهد الدرس');
      a.href = item.url;
      a.target = '_blank';
      a.rel = 'noreferrer';
      a.className = 'primary';
    }
    if (page === 'questions') {
      item.answers.forEach((answer, i) => {
        const btn = add(card, 'button', answer);
        btn.className = 'opt';
        btn.onclick = () => {
          card.querySelectorAll('.opt').forEach(o => o.className = 'opt');
          btn.className = 'opt ' + (i === item.correct ? 'ok' : 'no');
        };
      });
    }
  });
}

// زراير القايمة (بتتغير مع اللغة)
const links = [];
function link(href, en, ar) {
  const a = add(nav, 'a');
  a.href = href;
  links.push([a, en, ar]);
  return a;
}
const relabel = () => links.forEach(([a, en, ar]) => a.textContent = english() ? en : ar);
new MutationObserver(() => { relabel(); draw(); })
  .observe(document.documentElement, { attributeFilter: ['lang'] });

onAuthStateChanged(auth, async user => {
  let teacher = false;
  try {
    if (user) teacher = await isTeacher(user);
  } catch (e) { console.error(e); }
  const allowed = !!user && (teacher || user.emailVerified);

  if (page && !allowed) return location.replace('login.html');
  if (page === 'teacher' && !teacher) return location.replace('index.html');

  links.splice(0).forEach(([a]) => a.remove());
  document.body.classList.toggle('in', allowed);
  if (allowed) {
    link('photos.html', 'Photos', 'الصور');
    if (teacher) link('teacher.html', 'Teacher panel', 'لوحة المدرس');
    link('#', 'Log out', 'خروج').onclick = async e => {
      e.preventDefault();
      await signOut(auth);
      location.href = 'login.html';
    };
    relabel();
  }
  if (!page) return;
  document.querySelector('main').style.visibility = 'visible';
  if (page === 'teacher') return;
  try {
    // الطالب يشوف محتوى مرحلته بس، والمدرس يشوف الكل
    let source = collection(db, page);
    if (!teacher) {
      const student = await getDoc(doc(db, 'students', user.uid));
      if (!student.exists()) throw new Error('الحساب ده مفيهوش مرحلة دراسية، سجّل من صفحة حساب جديد');
      source = query(source, where('grade', '==', student.data().grade));
    }
    const snap = await getDocs(source);
    items = snap.docs.map(d => d.data())
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    draw();
  } catch (e) {
    document.getElementById('list').textContent = 'حصلت مشكلة في التحميل: ' + e.message;
  }
});
