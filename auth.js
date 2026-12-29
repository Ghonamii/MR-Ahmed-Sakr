// ===== التسجيل والدخول =====
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, deleteUser } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { doc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
import { auth, db, isTeacher, signOut } from './firebase.js';

auth.languageCode = 'ar'; // إيميل التأكيد بالعربي

const msg = document.getElementById('msg');
const value = id => document.getElementById(id).value.trim();
const password = () => document.getElementById('password').value;

// رسايل الأخطاء بالعربي
const ERRORS = {
  'auth/email-already-in-use': 'الإيميل ده متسجّل قبل كده',
  'auth/invalid-email': 'الإيميل مكتوب غلط',
  'auth/invalid-credential': 'الإيميل أو كلمة السر غلط',
  'auth/weak-password': 'كلمة السر ضعيفة',
  'auth/password-does-not-meet-requirements': 'كلمة السر ضعيفة',
  'auth/too-many-requests': 'محاولات كتير، استنى شوية وجرّب تاني',
  'auth/network-request-failed': 'اتأكد من الإنترنت',
  'auth/unauthorized-domain': 'الدومين ده مش مضاف في Firebase',
  'permission-denied': 'قاعدة البيانات رفضت الحفظ (راجع Rules)'
};

// بتشغّل أي فورم وتعرض النتيجة
function handle(formId, action) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const button = form.querySelector('button');
    button.disabled = true;
    msg.textContent = 'لحظة...';
    try {
      msg.textContent = await action();
    } catch (error) {
      msg.textContent = ERRORS[error.code] || 'حصلت مشكلة: ' + error.message;
    }
    button.disabled = false;
  });
}

// حساب جديد
handle('signup-form', async () => {
  const name = value('name');
  const phone = value('phone');
  const grade = value('grade');
  if (!name || name.length > 100) return 'اكتب الاسم صح';
  if (!phone || phone.length > 20) return 'اكتب رقم الموبايل صح';

  const { user } = await createUserWithEmailAndPassword(auth, value('email'), password());
  try {
    await setDoc(doc(db, 'students', user.uid), { name, phone, grade, createdAt: serverTimestamp() });
  } catch (error) {
    // لو البيانات ما اتحفظتش نمسح الحساب عشان الطالب يقدر يسجّل تاني
    await deleteUser(user);
    throw error;
  }
  try {
    await sendEmailVerification(user);
  } catch (error) {
    await signOut(auth);
    return 'الحساب اتعمل، سجّل دخول عشان نبعتلك إيميل التأكيد';
  }
  await signOut(auth);
  return 'تم التسجيل، افتح الإيميل وأكّد الحساب (بص كمان في Spam)';
});

// تسجيل الدخول
handle('login-form', async () => {
  const { user } = await signInWithEmailAndPassword(auth, value('email'), password());
  // المدرس يدخل على لوحته على طول
  if (await isTeacher(user)) {
    location.href = 'teacher.html';
    return 'أهلًا يا مستر';
  }
  if (!user.emailVerified) {
    let text = 'أكّد الإيميل الأول، بعتنالك رسالة (بص كمان في Spam)';
    try {
      await sendEmailVerification(user);
    } catch (error) {
      if (error.code !== 'auth/too-many-requests') throw error;
      text = 'أكّد الإيميل الأول: افتح الرسالة اللي وصلتك قبل كده (بص في Spam) ودوس اللينك';
    } finally {
      await signOut(auth);
    }
    return text;
  }
  location.href = 'index.html';
  return 'أهلًا بيك';
});
