const data = {
    users: {}, // { uid: { name, email, role } }
    orders: [], // Array of orders
    medicines: [
        {
            _id: '1',
            name: 'Paracetamol 500mg',
            description: 'Effective pain relief and fever reducer.',
            price: 25.00,
            stock: 150,
            category: 'Pain Relief'
        },
        {
            _id: '2',
            name: 'Ibuprofen 400mg',
            description: 'Anti-inflammatory pain reliever.',
            price: 45.00,
            stock: 100,
            category: 'Pain Relief'
        },
        {
            _id: '3',
            name: 'Amoxicillin 250mg',
            description: 'Broad-spectrum antibiotic.',
            price: 120.00,
            stock: 80,
            category: 'Antibiotics'
        },
        {
            _id: '4',
            name: 'Cetirizine 10mg',
            description: 'Antihistamine for allergy relief.',
            price: 35.00,
            stock: 200,
            category: 'Cold & Flu'
        },
        {
            _id: '5',
            name: 'Vitamin D3',
            description: 'Vitamin supplement for bone health.',
            price: 180.00,
            stock: 90,
            category: 'Vitamins'
        },
        {
            _id: '6',
            name: 'Dolo 650',
            description: 'Fever and pain reliever.',
            price: 30.00,
            stock: 300,
            category: 'Pain Relief'
        }
    ]
};

// Initialize default admin locally
data.users['admin-local-id'] = {
    name: 'Admin',
    email: 'admin@clinic.com',
    role: 'admin'
};

module.exports = data;
