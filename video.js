// ===== الفيديوهات =====
// t: اسم الدرس [عربي, English]
// url: حط هنا لينك اليوتيوب
const V = [
  { t: ['الدرس الأول', 'Lesson 1'], url: '' },
  { t: ['الدرس الثاني', 'Lesson 2'], url: '' },
  { t: ['الدرس الثالث', 'Lesson 3'], url: '' }
];

// ===== رسم كروت الدروس =====
function render() {
  const n = document.documentElement.lang === 'en' ? 1 : 0; // رقم اللغة
  const list = document.getElementById('list');
  list.innerHTML = '';

  V.forEach(video => {
    const card = document.createElement('article');
    card.innerHTML = '<span class="course-icon">▶</span><h3></h3>';
    card.querySelector('h3').textContent = video.t[n];

    // لو فيه لينك يظهر زرار، ولو مفيش تظهر كلمة "قريبًا"
    const action = document.createElement(video.url ? 'a' : 'p');
    if (video.url) {
      action.textContent = n ? 'Watch' : 'شاهد الدرس';
      action.href = video.url;
      action.target = '_blank';
      action.rel = 'noreferrer';
      action.className = 'primary';
    } else {
      action.textContent = n ? 'Coming soon' : 'قريبًا';
    }

    card.append(action);
    list.append(card);
  });
}
