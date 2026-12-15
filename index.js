const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});

// Баланс в памяти (при перезапуске сбрасывается)
const balances = {};

app.get('/', (req, res) => {
    res.send('Mines backend is running');
});

// Получить баланс
app.get('/balance/:userId', (req, res) => {
    const id = req.params.userId;
    if (!balances[id]) balances[id] = 1000;
    res.json({ balance: balances[id] });
});

// Списать ставку
app.post('/bet', (req, res) => {
    const { userId, amount } = req.body;
    if (!balances[userId]) balances[userId] = 1000;
    if (balances[userId] < amount) return res.status(400).json({ error: 'Недостаточно средств' });
    balances[userId] -= amount;
    res.json({ balance: balances[userId] });
});

// Зачислить выигрыш
app.post('/win', (req, res) => {
    const { userId, amount } = req.body;
    if (!balances[userId]) balances[userId] = 1000;
    balances[userId] += amount;
    res.json({ balance: balances[userId] });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
