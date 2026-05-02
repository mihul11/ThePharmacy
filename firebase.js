const { initializeApp } = require('firebase/app');

const firebaseConfig = {
    apiKey: "AIzaSyBfd20bfUyEj30ZHIjEz5DxXm5DZ027tlw",
    authDomain: "thepharmacy-clinic-web.firebaseapp.com",
    projectId: "thepharmacy-clinic-web",
    storageBucket: "thepharmacy-clinic-web.firebasestorage.app",
    messagingSenderId: "527959341812",
    appId: "1:527959341812:web:8f59761140bdb4a1aabca1"
};

const app = initializeApp(firebaseConfig);

// Helper for Auth REST API
async function firebaseLogin(email, password) {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${firebaseConfig.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error.message || 'Login failed');
    return data;
}

async function firebaseSignup(email, password) {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${firebaseConfig.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error.message || 'Signup failed');
    return data;
}

module.exports = {
    firebaseLogin,
    firebaseSignup
};
