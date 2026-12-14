require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
app.use(express.json());

// Auth OTP, Cashfree Orders, Admin & Shipping Routes
   app.use('/api/auth', require('./routes/auth'));
   app.use('/api/orders', require('./routes/orders'));
   app.use('/api/admin', require('./routes/admin'));
   app.use('/api/shipping', require('./routes/shipping'));

app.get('/health', (req, res) => res.json({ status: 'Gharkart API Live' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Gharkart server running on port ${PORT}`));
