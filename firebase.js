// ===== تشغيل Firebase (مشترك لكل الصفحات) =====
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { getFirestore, doc, getDoc } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
import { firebaseConfig } from './config.js';

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// المدرس هو اللي ليه مستند في teachers (بيتضاف من Firebase بس)
export const isTeacher = async user => (await getDoc(doc(db, 'teachers', user.uid))).exists();
export { onAuthStateChanged, signOut };
