const express = require('express');
const router = express.Router();
const data = require('../data');
const { sendEmail } = require('../utils/mailer');

// Checkout page
router.get('/checkout', (req, res) => {
    const cart = req.session.cart || [];
    if (cart.length === 0) {
        return res.redirect('/cart');
    }
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    res.render('checkout', { title: 'Checkout', cart, total, error: null });
});

// Place order
router.post('/checkout', (req, res) => {
    const cart = req.session.cart || [];
    if (cart.length === 0) {
        return res.redirect('/cart');
    }

    const { name, phone, email, address } = req.body;

    if (!name || !phone || !address) {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        return res.render('checkout', {
            title: 'Checkout',
            cart,
            total,
            error: 'Name, phone number, and address are required'
        });
    }

    const orderItems = [];
    for (const item of cart) {
        const medicineIndex = data.medicines.findIndex(m => m._id === item.medicineId);
        if (medicineIndex === -1) {
            const total = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
            return res.render('checkout', { title: 'Checkout', cart, total, error: `${item.name} is no longer available` });
        }
        const medicine = data.medicines[medicineIndex];
        if (medicine.stock < item.quantity) {
            const total = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
            return res.render('checkout', { title: 'Checkout', cart, total, error: `${item.name} only has ${medicine.stock} units in stock` });
        }

        // Decrement stock immediately since it's local memory
        data.medicines[medicineIndex].stock -= item.quantity;

        orderItems.push({
            medicineId: medicine._id,
            name: medicine.name,
            quantity: item.quantity,
            price: medicine.price
        });
    }

    const total = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const newOrder = {
        _id: Date.now().toString(),
        customer: {
            name: name.trim(),
            phone: phone.trim(),
            email: email ? email.trim() : '',
            address: address.trim()
        },
        userId: req.session.userId || null,
        items: orderItems,
        total,
        status: 'pending',
        paymentMethod: 'Cash on Delivery',
        createdAt: new Date().toISOString()
    };

    data.orders.push(newOrder);

    // Send confirmation email if they provided one
    if (email) {
        let orderHTML = `<h2>Order Confirmed!</h2>
        <p>Thank you for your order, <strong>${newOrder.customer.name}</strong>.</p>
        <p>Your Order ID is: <strong>#${newOrder._id}</strong></p>
        <hr><h3>Items:</h3><ul>`;

        newOrder.items.forEach(i => {
            orderHTML += `<li>${i.name} (x${i.quantity}) - ₹${(i.price * i.quantity).toFixed(2)}</li>`;
        });
        orderHTML += `</ul><hr><h3>Total: ₹${total.toFixed(2)}</h3><p>We will deliver this to: ${newOrder.customer.address}</p>`;

        sendEmail(
            email,
            `Order Receipt: #${newOrder._id}`,
            `Your order #${newOrder._id} has been placed. Total: ₹${total.toFixed(2)}`,
            orderHTML
        );
    }

    req.session.cart = [];

    res.redirect(`/order-confirmation/${newOrder._id}`);
});

// Order confirmation
router.get('/order-confirmation/:id', (req, res) => {
    const order = data.orders.find(o => o._id === req.params.id);
    if (!order) {
        return res.redirect('/');
    }
    res.render('order-confirmation', { title: 'Order Confirmed', order });
});

module.exports = router;
