// ============================================================
//  Firebase Firestore — Contact Form Integration
//  HOW TO SET UP:
//  1. Go to https://console.firebase.google.com/
//  2. Create a project (or use existing)
//  3. Click "Web" app icon (</>), register app, copy the config below
//  4. Go to Firestore Database → Create database → Start in test mode
//  5. Replace the placeholder values in firebaseConfig with your real ones
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp }
    from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// ── ⚠️ REPLACE THESE WITH YOUR FIREBASE PROJECT VALUES ──────
const firebaseConfig = {
    apiKey: "AIzaSyCqiIaPr7VaXadrCUQFt1cu7M_Kg8Txj60",
    authDomain: "talk-c7a4f.firebaseapp.com",
    projectId: "talk-c7a4f",
    storageBucket: "talk-c7a4f.firebasestorage.app",
    messagingSenderId: "946646181511",
    appId: "1:946646181511:web:d3aec447b7f9a6484a3a22",
    measurementId: "G-R6250KSVH9",
};
// ────────────────────────────────────────────────────────────

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ── DOM references ──────────────────────────────────────────
const form = document.getElementById('contact-form');
const nameInput = document.getElementById('form-name');
const emailInput = document.getElementById('form-email');
const msgInput = document.getElementById('form-message');
const submitBtn = document.getElementById('submit-btn');
const statusBox = document.getElementById('form-status');

// ── Helper: show status banner ──────────────────────────────
function showStatus(type, text) {
    statusBox.textContent = text;
    statusBox.className = `form-status form-status--${type} form-status--visible`;
    // Auto-hide success after 5 s
    if (type === 'success') {
        setTimeout(() => {
            statusBox.classList.remove('form-status--visible');
        }, 5000);
    }
}

// ── Helper: set button loading state ───────────────────────
function setLoading(loading) {
    submitBtn.disabled = loading;
    submitBtn.classList.toggle('btn--loading', loading);
}

// ── Form submit handler ──────────────────────────────────────
if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        setLoading(true);
        statusBox.className = 'form-status'; // hide previous status

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const message = msgInput.value.trim();

        try {
            await addDoc(collection(db, 'messages'), {
                name,
                email,
                message,
                sentAt: serverTimestamp()
            });

            showStatus('success', '✨ Message sent! I\'ll get back to you soon.');
            form.reset();

        } catch (err) {
            console.error('Firestore error:', err);
            showStatus('error', '⚠️ Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    });
}
