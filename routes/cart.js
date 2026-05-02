const express = require('express');
const router = express.Router();
const data = require('../data');

// View cart
router.get('/', (req, res) => {
    const cart = req.session.cart || [];
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    res.render('cart', { title: 'Your Cart', cart, total });
});

// Add to cart
router.post('/add', (req, res) => {
    const { medicineId, quantity } = req.body;
    const qty = parseInt(quantity) || 1;

    const medicine = data.medicines.find(m => m._id === medicineId);
    if (!medicine) {
        return res.status(404).json({ success: false, message: 'Medicine not found' });
    }

    if (medicine.stock < 1) {
        return res.status(400).json({ success: false, message: 'Out of stock' });
    }

    if (!req.session.cart) req.session.cart = [];

    // Check if already in cart
    const existingIndex = req.session.cart.findIndex(
        item => item.medicineId === medicineId
    );

    if (existingIndex > -1) {
        req.session.cart[existingIndex].quantity += qty;
    } else {
        req.session.cart.push({
            medicineId: medicine._id,
            name: medicine.name,
            price: medicine.price,
            quantity: qty,
            imageUrl: medicine.imageUrl || '',
            stock: medicine.stock
        });
    }

    const cartCount = req.session.cart.reduce((sum, item) => sum + item.quantity, 0);
    res.json({ success: true, message: `${medicine.name} added to cart`, cartCount });
});

// Update quantity
router.post('/update', (req, res) => {
    const { medicineId, quantity } = req.body;
    const qty = parseInt(quantity);

    if (!req.session.cart) return res.redirect('/cart');

    const index = req.session.cart.findIndex(item => item.medicineId === medicineId);
    if (index > -1) {
        if (qty <= 0) {
            req.session.cart.splice(index, 1);
        } else {
            req.session.cart[index].quantity = qty;
        }
    }

    if (req.headers['content-type'] === 'application/json') {
        const cart = req.session.cart;
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        return res.json({ success: true, cart, total, cartCount });
    }

    res.redirect('/cart');
});

// Remove from cart
router.post('/remove', (req, res) => {
    const { medicineId } = req.body;

    if (!req.session.cart) return res.redirect('/cart');

    req.session.cart = req.session.cart.filter(item => item.medicineId !== medicineId);

    if (req.headers['content-type'] === 'application/json') {
        const cart = req.session.cart;
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        return res.json({ success: true, cart, total, cartCount });
    }

    res.redirect('/cart');
});

module.exports = router;
