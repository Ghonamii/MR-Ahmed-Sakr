// ===== الأسئلة =====
// q: السؤال [عربي, English]
// a: الإجابات
// correct: رقم الإجابة الصح (العد يبدأ من 0)
const Q = [
  {
    q: ['ما الرمز الكيميائي للماء؟', 'What is the chemical formula of water?'],
    a: [['CO₂', 'CO₂'], ['H₂O', 'H₂O'], ['O₂', 'O₂']],
    correct: 1
  },
  {
    q: ['ما الكوكب الأقرب إلى الشمس؟', 'Which planet is closest to the Sun?'],
    a: [['عطارد', 'Mercury'], ['الزهرة', 'Venus'], ['المريخ', 'Mars']],
    correct: 0
  },
  {
    q: ['أي عضو يضخ الدم في الجسم؟', 'Which organ pumps blood?'],
    a: [['الرئة', 'Lung'], ['الكبد', 'Liver'], ['القلب', 'Heart']],
    correct: 2
  }
];

// ===== رسم الأسئلة على الصفحة =====
function render() {
  const n = document.documentElement.lang === 'en' ? 1 : 0; // رقم اللغة
  const list = document.getElementById('list');
  list.innerHTML = '';

  Q.forEach(item => {
    // كارت لكل سؤال
    const card = document.createElement('article');
    const title = document.createElement('h3');
    title.textContent = item.q[n];
    card.append(title);

    // زرار لكل إجابة: أخضر لو صح وأحمر لو غلط
    item.a.forEach((answer, i) => {
      const btn = document.createElement('button');
      btn.className = 'opt';
      btn.textContent = answer[n];
      btn.onclick = () => {
        card.querySelectorAll('.opt').forEach(o => o.className = 'opt');
        btn.className = 'opt ' + (i === item.correct ? 'ok' : 'no');
      };
      card.append(btn);
    });

    list.append(card);
  });
}
