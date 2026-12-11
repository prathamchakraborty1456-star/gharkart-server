const express = require('express');
const router = express.Router();
const axios = require('axios');

// POST /api/orders/checkout
// Creates a Cashfree Sandbox Order and returns payment_session_id
router.post('/checkout', async (req, res) => {
  const { items, shipping_address } = req.body;

  if (!items || !items.length || !shipping_address) {
    return res.status(400).json({ error: 'Items and shipping address are required' });
  }

  try {
    // Calculate total amount (fallback ₹499 if item prices aren't passed)
    const orderAmount = items.reduce((sum, item) => sum + (item.price || 499) * (item.quantity || 1), 0);
    const orderId = `GK_${Date.now()}`;

    const response = await axios.post(
      'https://sandbox.cashfree.com/pg/orders',
      {
        order_id: orderId,
        order_amount: orderAmount,
        order_currency: 'INR',
        customer_details: {
          customer_id: `cust_${Date.now()}`,
          customer_name: shipping_address.name || 'Gharkart Customer',
          customer_email: shipping_address.email || 'customer@gharkart.in',
          customer_phone: shipping_address.phone || '9999999999'
        },
        order_meta: {
          return_url: `${process.env.FRONTEND_URL || 'https://snazzy-seahorse-97417a.netlify.app'}?order_id={order_id}`
        }
      },
      {
        headers: {
          'x-client-id': process.env.CASHFREE_APP_ID,
          'x-client-secret': process.env.CASHFREE_SECRET_KEY,
          'x-api-version': '2023-08-01',
          'Content-Type': 'application/json'
        }
      }
    );

    res.json({
      success: true,
      order_id: orderId,
      payment_session_id: response.data.payment_session_id
    });
  } catch (err) {
    console.error('Cashfree error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to create Cashfree order' });
  }
});

module.exports = router;
