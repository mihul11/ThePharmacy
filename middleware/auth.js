const data = require('../data');

// Attach user data to all templates
const attachUser = (req, res, next) => {
    res.locals.user = null;
    res.locals.cart = req.session.cart || [];
    res.locals.cartCount = (req.session.cart || []).reduce((sum, item) => sum + item.quantity, 0);

    if (req.session.userId) {
        const userRole = data.users[req.session.userId]?.role || 'patient';
        const userName = data.users[req.session.userId]?.name || 'User';
        res.locals.user = { _id: req.session.userId, role: userRole, name: userName };
    }
    next();
};

// Require admin role
const isAdmin = (req, res, next) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    const user = data.users[req.session.userId];
    if (!user || user.role !== 'admin') {
        // If it's the default admin account, allow
        if (req.session.userId === 'admin-local-id') {
            return next();
        }
        return res.status(403).render('error', {
            title: 'Access Denied',
            error: 'You do not have permission to access this page.'
        });
    }
    req.user = { _id: req.session.userId, ...user };
    next();
};

// Require login
const isLoggedIn = (req, res, next) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    next();
};

module.exports = { attachUser, isAdmin, isLoggedIn };
