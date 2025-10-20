const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;
const HOST = '0.0.0.0';

// Serve static files (HTML, CSS)
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ service: 'currency-converter', status: 'ok' });
});

// Convert endpoint
app.get('/convert', async (req, res) => {
  try {
    const from = (req.query.from || 'USD').toUpperCase();
    const to = (req.query.to || 'INR').toUpperCase();
    const amount = parseFloat(req.query.amount || '1');

    if (!from || !to || isNaN(amount)) {
      return res.status(400).json({ error: 'Provide valid "from", "to" and numeric "amount"' });
    }

    const url = `https://open.er-api.com/v6/latest/${from}`;
    const apiRes = await axios.get(url);

    if (apiRes.data.result !== 'success') {
      return res.status(502).json({ error: 'Rate provider error', provider: apiRes.data });
    }

    const rate = apiRes.data.rates[to];
    if (!rate) {
      return res.status(400).json({ error: `Invalid currency code: ${to}` });
    }

    return res.json({
      from,
      to,
      amount,
      rate,
      result: amount * rate,
      provider: 'open.er-api.com',
      date: apiRes.data.time_last_update_utc
    });

  } catch (err) {
    console.error('Error:', err.message || err);
    return res.status(500).json({ error: 'server_error', details: err.message || String(err) });
  }
});

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, HOST, () => {
  console.log(`✅ Currency Converter running at http://${HOST}:${PORT}`);
});
