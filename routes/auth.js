const express = require('express');
const router = express.Router();
const axios = require('axios');

router.post('/send-otp', async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ error: 'Email and OTP required' });

  try {
    await axios.post(
      'https://api.resend.com/emails',
      {
        from: 'Gharkart <onboarding@resend.dev>',
        to: email,
        subject: `Your Gharkart OTP: ${otp}`,
        html: `<p>Your 6-digit verification code for <strong>Gharkart</strong> is: <strong style="font-size:20px;">${otp}</strong></p><p>Valid for 10 minutes.</p>`
      },
      { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send OTP email' });
  }
});

module.exports = router;
