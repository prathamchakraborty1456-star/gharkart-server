const express = require('express');
const router = express.Router();
const axios = require('axios');

// GET /api/shipping/check-pin/:pincode
// Checks real Indian PIN code details (City, State) & Shiprocket courier serviceability
router.get('/check-pin/:pincode', async (req, res) => {
  const { pincode } = req.params;

  if (!/^\d{6}$/.test(pincode)) {
    return res.status(400).json({ serviceable: false, error: 'Please enter a valid 6-digit Indian PIN code.' });
  }

  try {
    // 1. Verify real Indian Post Office PIN code to get District & State
    const postalRes = await axios.get(`https://api.postalpincode.in/pincode/${pincode}`, { timeout: 5000 });
    const postData = postalRes.data?.[0];

    if (!postData || postData.Status !== 'Success' || !postData.PostOffice?.length) {
      return res.status(404).json({
        serviceable: false,
        error: `PIN code ${pincode} was not found in India Post database.`
      });
    }

    const office = postData.PostOffice[0];
    const city = office.District || office.Block || office.Name;
    const state = office.State;

    // 2. Check Shiprocket API if credentials are configured in Render Environment
    let courierName = 'Shiprocket Surface / Air';
    let estimatedDays = state === 'Assam' ? '2–3 days' : '3–5 days';
    let codAvailable = true;

    if (process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD) {
      try {
        const authRes = await axios.post('https://apiv2.shiprocket.in/v1/external/auth/login', {
          email: process.env.SHIPROCKET_EMAIL,
          password: process.env.SHIPROCKET_PASSWORD
        });
        const token = authRes.data.token;

        const srRes = await axios.get('https://apiv2.shiprocket.in/v1/external/courier/serviceability/', {
          params: {
            pickup_postcode: process.env.PICKUP_PINCODE || '783380',
            delivery_postcode: pincode,
            cod: 1,
            weight: 0.5
          },
          headers: { Authorization: `Bearer ${token}` }
        });

        const couriers = srRes.data?.data?.available_courier_companies || [];
        if (couriers.length > 0) {
          courierName = couriers[0].courier_name;
          estimatedDays = `${couriers[0].estimated_delivery_days || 4} days`;
          codAvailable = couriers.some(c => c.cod === 1);
        }
      } catch (srErr) {
        console.warn('Shiprocket API fallback used:', srErr.message);
      }
    }

    res.json({
      serviceable: true,
      pincode,
      city,
      state,
      courier: courierName,
      estimated_days: estimatedDays,
      cod_available: codAvailable
    });
  } catch (err) {
    console.error('PIN check error:', err.message);
    res.status(500).json({ serviceable: false, error: 'Unable to verify PIN right now. Please try again.' });
  }
});

module.exports = router;
