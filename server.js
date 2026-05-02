require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

async function startServer() {
  // Session config (in-memory for simple usage, since connect-mongo is removed)
  const sessionConfig = {
    secret: process.env.SESSION_SECRET || 'fallback_secret',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 } // 7 days
  };

  // ── Middleware ───────────────────────────────────────────────────
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.use(express.static(path.join(__dirname, 'public')));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(session(sessionConfig));

  // Initialize cart in session
  app.use((req, res, next) => {
    if (!req.session.cart) {
      req.session.cart = [];
    }
    next();
  });

  // Make session data available to all templates
  const { attachUser } = require('./middleware/auth');
  app.use(attachUser);

  // ── Routes ──────────────────────────────────────────────────────
  app.use('/', require('./routes/medicines'));
  app.use('/', require('./routes/auth'));
  app.use('/cart', require('./routes/cart'));
  app.use('/', require('./routes/orders'));
  app.use('/admin', require('./routes/admin'));

  // 404 handler
  app.use((req, res) => {
    res.status(404).render('404', { title: 'Page Not Found' });
  });

  // Error handler
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', { title: 'Error', error: err.message });
  });

  // ── Start Server ────────────────────────────────────────────────
  app.listen(PORT, () => {
    console.log(`🏥 ThePharmacy running at http://localhost:${PORT}`);
  });
}

startServer();
