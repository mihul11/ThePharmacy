const express = require('express');
const router = express.Router();
const { isAdmin } = require('../middleware/auth');
const data = require('../data');

router.use(isAdmin);

// Dashboard
router.get('/', (req, res) => {
    let lowStock = 0;
    data.medicines.forEach(m => {
        if (m.stock <= 5) lowStock++;
    });

    let totalOrders = 0;
    let pendingOrders = 0;
    let totalRevenue = 0;
    let recentOrders = [];

    data.orders.forEach(order => {
        totalOrders++;
        if (order.status === 'pending') pendingOrders++;
        if (order.status !== 'cancelled') totalRevenue += order.total;
        recentOrders.push(order);
    });

    recentOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    recentOrders = recentOrders.slice(0, 5);

    res.render('admin/dashboard', {
        title: 'Admin Dashboard',
        stats: {
            totalMedicines: data.medicines.length,
            totalOrders,
            pendingOrders,
            totalUsers: Object.keys(data.users).length,
            lowStock,
            totalRevenue
        },
        recentOrders
    });
});

// ── Medicines Management ─────────────────────────────────────────

router.get('/medicines', (req, res) => {
    const medicines = [...data.medicines].sort((a, b) => a.name.localeCompare(b.name));
    res.render('admin/medicines', { title: 'Manage Medicines', medicines });
});

router.get('/medicines/add', (req, res) => {
    res.render('admin/medicine-form', { title: 'Add Medicine', medicine: null, error: null });
});

router.post('/medicines/add', (req, res) => {
    const { name, description, price, stock, category, imageUrl } = req.body;

    if (!name || !price) {
        return res.render('admin/medicine-form', {
            title: 'Add Medicine',
            medicine: req.body,
            error: 'Name and price are required'
        });
    }

    data.medicines.push({
        _id: Date.now().toString(),
        name: name.trim(),
        description: description || '',
        price: parseFloat(price),
        stock: parseInt(stock) || 0,
        category: category || 'General',
        imageUrl: imageUrl || '',
        createdAt: new Date().toISOString()
    });

    res.redirect('/admin/medicines');
});

router.get('/medicines/edit/:id', (req, res) => {
    const medicine = data.medicines.find(m => m._id === req.params.id);
    if (!medicine) return res.redirect('/admin/medicines');
    res.render('admin/medicine-form', {
        title: 'Edit Medicine',
        medicine,
        error: null
    });
});

router.post('/medicines/edit/:id', (req, res) => {
    const { name, description, price, stock, category, imageUrl } = req.body;
    const index = data.medicines.findIndex(m => m._id === req.params.id);

    if (index > -1) {
        data.medicines[index] = {
            ...data.medicines[index],
            name: name.trim(),
            description: description || '',
            price: parseFloat(price),
            stock: parseInt(stock) || 0,
            category: category || 'General',
            imageUrl: imageUrl || ''
        };
    }
    res.redirect('/admin/medicines');
});

router.post('/medicines/delete/:id', (req, res) => {
    data.medicines = data.medicines.filter(m => m._id !== req.params.id);
    res.redirect('/admin/medicines');
});

// ── Orders Management ─────────────────────────────────────────

router.get('/orders', (req, res) => {
    const statusFilter = req.query.status || '';

    let orders = [...data.orders];
    if (statusFilter) {
        orders = orders.filter(o => o.status === statusFilter);
    }
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.render('admin/orders', { title: 'Manage Orders', orders, currentStatus: statusFilter });
});

router.post('/orders/:id/status', (req, res) => {
    const { status } = req.body;
    const order = data.orders.find(o => o._id === req.params.id);
    if (order) {
        order.status = status;
    }
    res.redirect('/admin/orders');
});

module.exports = router;
