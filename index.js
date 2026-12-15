const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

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
