// ===== التسجيل والدخول =====
const msg = document.getElementById('msg');
const value = id => document.getElementById(id).value.trim();

// لو لسه ما حطيتش بيانات المشروع
const ready = SUPABASE_URL.startsWith('https://') && window.supabase;
const db = ready ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

// بتشغّل أي فورم وتعرض النتيجة
function handle(formId, action) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!db) {
      msg.textContent = 'قاعدة البيانات لسه ما اتربطتش (config.js)';
      return;
    }
    const button = form.querySelector('button');
    button.disabled = true;
    msg.textContent = 'لحظة...';
    try {
      msg.textContent = await action();
    } catch (error) {
      msg.textContent = 'حصلت مشكلة: ' + error.message;
    }
    button.disabled = false;
  });
}

// حساب جديد
handle('signup-form', async () => {
  const { error } = await db.auth.signUp({
    email: value('email'),
    password: document.getElementById('password').value,
    options: {
      data: { name: value('name'), phone: value('phone'), grade: value('grade') }
    }
  });
  if (error) throw error;
  return 'تم التسجيل، افتح الإيميل وأكّد الحساب';
});

// تسجيل الدخول
handle('login-form', async () => {
  const { error } = await db.auth.signInWithPassword({
    email: value('email'),
    password: document.getElementById('password').value
  });
  if (error) throw error;
  location.href = 'index.html';
  return 'أهلًا بيك';
});