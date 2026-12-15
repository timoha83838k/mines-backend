const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});

app.get('/', (req, res) => {
    res.send('Mines backend is running');
});

app.get('/gifts', async (req, res) => {
    try {
        const token = process.env.BOT_TOKEN;
        if (!token) {
            return res.status(500).json({ error: 'BOT_TOKEN not set' });
        }
        const response = await fetch(
            `https://api.telegram.org/bot${token}/getAvailableGifts`
        );
        const data = await response.json();
        res.json(data);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
