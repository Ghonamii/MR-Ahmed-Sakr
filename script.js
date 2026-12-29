// ===== قايمة الموبايل: تفتح وتقفل =====
const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
menu.addEventListener('click', () => nav.classList.toggle('open'));

// ===== الترجمة: النص الإنجليزي وقصاده العربي =====
const T = {
  "Log in": "تسجيل الدخول",
  "Sign up": "حساب جديد",
  "Email": "الإيميل",
  "Password": "كلمة السر (8 حروف على الأقل)",
  "Full name": "الاسم بالكامل",
  "Phone number": "رقم الموبايل",
  "School year": "السنة الدراسية",
  "First prep": "أولى إعدادي",
  "Second prep": "تانية إعدادي",
  "Third prep": "تالتة إعدادي",
  "Create account": "إنشاء الحساب",
  "No account yet?": "معندكش حساب؟",
  "Already have an account?": "عندك حساب؟",
  "Questions": "الأسئلة",
  "Photos": "الصور",
  "Videos": "الفيديوهات",
  "Test yourself": "اختبر نفسك",
  "Choose an answer to see if it is right.": "اختار الإجابة وشوف صح ولا غلط.",
  "Video lessons": "دروس الفيديو",
  "Lessons will appear here as they are added.": "الدروس هتظهر هنا أول ما تتضاف.",
  "Home": "الرئيسية",
  "Courses": "الكورسات",
  "Why Me": "ليه أنا",
  "Contact": "تواصل",
  "Let’s Talk": "كلّمنا",
  "SCIENCE TEACHER": "مدرس العلوم",
  "SCIENCE • KNOWLEDGE • SUCCESS": "علوم • معرفة • نجاح",
  "Make Science": "خلّي العلوم",
  "Make Sense.": "سهلة ومفهومة.",
  "Discover the beauty of science with clear explanations, engaging lessons, and a learning experience built around your success.": "اكتشف جمال العلوم بشرح واضح ودروس ممتعة وتجربة تعليم هدفها نجاحك.",
  "Explore Courses": "شوف الكورسات",
  "Discover More": "اعرف أكتر",
  "Understand": "افهم",
  "Practice": "اتدرّب",
  "Achieve": "اتفوّق",
  "Learn with confidence": "اتعلّم بثقة",
  "Your science journey starts here": "رحلتك مع العلوم بتبدأ هنا",
  "Clear Explanations": "شرح واضح",
  "Complex ideas made simple": "الأفكار الصعبة ببساطة",
  "Smart Learning": "تعلّم ذكي",
  "Learn at your own pace": "ذاكر على مهلك",
  "Practice & Progress": "تدريب وتقدّم",
  "Build skills with confidence": "نمّي مهاراتك بثقة",
  "Student Support": "دعم الطلاب",
  "Guidance every step": "معاك خطوة بخطوة",
  "YOUR NEXT STEP": "خطوتك الجاية",
  "Explore. Learn.": "اكتشف. اتعلّم.",
  "Excel.": "اتميّز.",
  "Build a strong foundation in science through focused lessons and consistent practice.": "أسّس نفسك في العلوم بدروس مركّزة وتدريب مستمر.",
  "01 / LEARN": "01 / اتعلّم",
  "02 / PRACTICE": "02 / اتدرّب",
  "03 / GROW": "03 / اتقدّم",
  "Science Lessons": "دروس العلوم",
  "Understand the concepts with structured, easy-to-follow explanations.": "افهم المفاهيم بشرح منظّم وسهل.",
  "Exams & Questions": "امتحانات وأسئلة",
  "Test your knowledge and improve your problem-solving skills.": "اختبر نفسك وحسّن مهارتك في الحل.",
  "Track Your Progress": "تابع مستواك",
  "Keep improving with a clear focus on your learning goals.": "استمر في التقدم وعينك على هدفك.",
  "LET’S GET STARTED": "يلا نبدأ",
  "Your future is built": "مستقبلك بيتبني",
  "one lesson at a time.": "حصة ورا حصة.",
  "Contact on WhatsApp": "تواصل على واتساب",
  "© 2026 MR / Ahmed Sakr. All rights reserved.": "© 2026 مستر أحمد صقر. كل الحقوق محفوظة.",
  "Back to top ↑": "ارجع لفوق ↑"
};

// بنجمع كل النصوص اللي ليها ترجمة في الصفحة
const nodes = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const node = walker.currentNode;
  const key = node.nodeValue.trim();
  if (T[key]) {
    nodes.push([node, node.nodeValue, node.nodeValue.replace(key, T[key])]);
  }
}

// ===== عناصر الصفحة =====
const root = document.documentElement;
const lang = document.querySelector('.lang');
const bulb = document.querySelector('.bulb');
const cord = bulb.querySelector('i');

// ===== حفظ اختيار الزائر (اللغة والوضع) =====
function save(key, value) {
  try { localStorage.setItem(key, value); } catch (e) {}
}
function load(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

// ===== تغيير اللغة =====
function setLang(l) {
  const ar = l !== 'en';
  root.lang = ar ? 'ar' : 'en';
  root.dir = ar ? 'rtl' : 'ltr';
  nodes.forEach(([node, english, arabic]) => node.nodeValue = ar ? arabic : english);
  lang.textContent = ar ? 'English' : 'عربي';
  save('lang', l);
  // إعادة رسم الأسئلة أو الفيديوهات باللغة الجديدة
  if (window.render) render();
}
lang.onclick = () => setLang(root.lang === 'ar' ? 'en' : 'ar');

// ===== الدارك مود =====
function setTheme(theme) {
  root.dataset.theme = theme;
  bulb.setAttribute('aria-pressed', theme === 'dark');
  bulb.classList.toggle('mix', theme === 'dark');
  save('theme', theme);
}
let mixing = null; // مؤقت الخلط
function toggle() {
  if (mixing) return;
  if (root.dataset.theme === 'dark') return setTheme('light');
  // الأول الازازتين يتخلطوا، وبعدين الموقع يسود
  bulb.classList.add('mix', 'pouring');
  setTimeout(() => setTheme('dark'), 1100);
  // بعد ما الازازة ترجع مكانها
  mixing = setTimeout(() => { mixing = null; bulb.classList.remove('pouring'); }, 1700);
}

// ===== شد الدورق لتحت =====
let startY = null; // مكان بداية الشد
let pulled = 0;    // المسافة اللي اتشدت

// أول ما تمسك الدورق
bulb.onpointerdown = e => {
  startY = e.clientY;
  pulled = 0;
  bulb.setPointerCapture(e.pointerId);
  cord.style.transition = 'none';
};

// وأنت بتشد: الحبل يطول (أقصى حاجة 90)
bulb.onpointermove = e => {
  if (startY === null) return;
  pulled = Math.max(0, Math.min(90, e.clientY - startY));
  cord.style.height = 36 + pulled + 'px';
};

// لما تسيبه: لو الشد أكتر من 45 يتغير الوضع
function release(ok) {
  if (startY === null) return;
  startY = null;
  cord.style.transition = '';
  cord.style.height = '';
  if (ok && pulled > 45) toggle();
}
bulb.onpointerup = () => release(true);
bulb.onpointercancel = () => release(false);

// للي بيستخدم الكيبورد (Enter)
bulb.onclick = e => {
  if (e.detail === 0) toggle();
};

// ===== أول ما الصفحة تفتح =====
setLang(load('lang') || 'ar');
setTheme(load('theme') || 'light');

// ===== الدخلة: تتشال بعد 5.2 ثانية أو بالضغط عليها =====
(() => {
  const intro = document.getElementById('intro');
  if (!intro) return;
  const end = () => intro.remove();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return end();
  intro.onclick = end;
  setTimeout(end, 5200);
})();
