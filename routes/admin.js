const express = require('express');
const router = express.Router();

// In-memory store for live orders & custom products (persists while server is active)
let liveOrders = [
  {
    id: "GK-2026-4821",
    customer: "Rohan Sharma",
    phone: "9876543210",
    pincode: "781001",
    amount: 1499,
    payment: "Cashfree UPI",
    status: "Pending",
    awb: "",
    createdAt: new Date().toISOString()
  }
];

let customProducts = [];

// GET /api/admin/orders - Fetch all orders for Admin Dashboard
router.get('/orders', (req, res) => {
  res.json({ success: true, orders: liveOrders });
});

// POST /api/admin/orders - Save a new order from Storefront
router.post('/orders', (req, res) => {
  const { id, customer, phone, pincode, amount, payment, items } = req.body;
  if (!id || !customer || !amount) {
    return res.status(400).json({ error: 'Order ID, customer, and amount are required' });
  }
  const newOrder = {
    id,
    customer,
    phone: phone || "",
    pincode: pincode || "",
    amount: Number(amount),
    payment: payment || "Cashfree",
    items: items || [],
    status: "Pending",
    awb: "",
    createdAt: new Date().toISOString()
  };
  liveOrders.unshift(newOrder);
  res.json({ success: true, order: newOrder });
});

// PATCH /api/admin/orders/:id - Update order status (Shipped, Refunded, Cancelled)
router.patch('/orders/:id', (req, res) => {
  const { status, awb } = req.body;
  const order = liveOrders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  if (status) order.status = status;
  if (awb) order.awb = awb;
  res.json({ success: true, order });
});

// GET /api/admin/products - Fetch admin-added products
router.get('/products', (req, res) => {
  res.json({ success: true, products: customProducts });
});

// POST /api/admin/products - Add a new product from Admin Dashboard
router.post('/products', (req, res) => {
  const product = { ...req.body, id: Date.now(), active: true };
  customProducts.unshift(product);
  res.json({ success: true, product });
});

// DELETE /api/admin/products/:id - Delete a custom product
router.delete('/products/:id', (req, res) => {
  customProducts = customProducts.filter(p => String(p.id) !== String(req.params.id));
  res.json({ success: true });
});

module.exports = router;
