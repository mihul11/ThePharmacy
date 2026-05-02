const express = require('express');
const router = express.Router();
const { firebaseLogin, firebaseSignup } = require('../firebase');
const { sendEmail } = require('../utils/mailer');
const data = require('../data');

function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

router.get('/login', (req, res) => {
    if (req.session.userId) return res.redirect('/');
    res.render('login', { title: 'Login', error: null });
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Auth via Firebase REST
        const authData = await firebaseLogin(email, password);
        const userId = authData.localId;

        // Generate OTP
        const otp = generateOTP();
        req.session.pendingUserId = userId;
        req.session.otp = otp;

        // Send email
        await sendEmail(
            email,
            "ThePharmacy - Login Verification",
            `Your verification code is: ${otp}`,
            `<h2>Login Verification</h2><p>Your one-time password is: <strong>${otp}</strong></p>`
        );

        res.redirect('/verify-otp');
    } catch (err) {
        res.render('login', { title: 'Login', error: err.message || 'Invalid email or password' });
    }
});

router.get('/register', (req, res) => {
    if (req.session.userId) return res.redirect('/');
    res.render('register', { title: 'Create Account', error: null });
});

router.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        if (!name || !email || !password) {
            return res.render('register', { title: 'Create Account', error: 'All fields are required' });
        }

        if (password.length < 6) {
            return res.render('register', { title: 'Create Account', error: 'Password must be at least 6 characters' });
        }

        // Create user in Firebase Auth
        const authData = await firebaseSignup(email, password);
        const userId = authData.localId;

        // Save profile locally in memory
        data.users[userId] = {
            name: name.trim(),
            email: email.toLowerCase().trim(),
            phone: phone || '',
            role: 'patient',
            createdAt: new Date().toISOString()
        };

        // Generate OTP
        const otp = generateOTP();
        req.session.pendingUserId = userId;
        req.session.otp = otp;

        // Send email
        await sendEmail(
            email,
            "Welcome to ThePharmacy - Verify Email",
            `Welcome to ThePharmacy! Your verification code is: ${otp}`,
            `<h2>Welcome to ThePharmacy!</h2><p>Your one-time password is: <strong>${otp}</strong></p>`
        );

        res.redirect('/verify-otp');
    } catch (err) {
        res.render('register', { title: 'Create Account', error: err.message || 'Something went wrong. Try again.' });
    }
});

router.get('/verify-otp', (req, res) => {
    if (req.session.userId) return res.redirect('/');
    if (!req.session.pendingUserId) return res.redirect('/login');
    res.render('verify-otp', { title: 'Verify OTP', error: null });
});

router.post('/verify-otp', (req, res) => {
    const { otp } = req.body;

    if (!req.session.pendingUserId || !req.session.otp) {
        return res.redirect('/login');
    }

    if (otp === req.session.otp) {
        req.session.userId = req.session.pendingUserId;
        delete req.session.pendingUserId;
        delete req.session.otp;

        const userRole = data.users[req.session.userId]?.role || 'patient';
        if (userRole === 'admin') {
            return res.redirect('/admin');
        }

        return res.redirect('/');
    }

    res.render('verify-otp', { title: 'Verify OTP', error: 'Invalid Code. Please check your email.' });
});

router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

module.exports = router;
