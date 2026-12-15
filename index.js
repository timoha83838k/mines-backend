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

// users[userId] = { balance, deposited, withdrawn }
const users = {};

function getUser(id) {
    if (!users[id]) users[id] = { balance: 1000, deposited: 0, withdrawn: 0 };
    return users[id];
}

app.get('/', (req, res) => {
    res.send('Mines backend is running');
});

// Получить баланс и статистику
app.get('/balance/:userId', (req, res) => {
    const u = getUser(req.params.userId);
    res.json({ balance: u.balance, deposited: u.deposited, withdrawn: u.withdrawn });
});

// Списать ставку
app.post('/bet', (req, res) => {
    const { userId, amount } = req.body;
    const u = getUser(userId);
    if (amount <= 0) return res.status(400).json({ error: 'Некорректная сумма' });
    if (u.balance < amount) return res.status(400).json({ error: 'Недостаточно средств' });
    u.balance -= amount;
    res.json({ balance: u.balance, deposited: u.deposited, withdrawn: u.withdrawn });
});

// Зачислить выигрыш
app.post('/win', (req, res) => {
    const { userId, amount } = req.body;
    const u = getUser(userId);
    if (amount <= 0) return res.status(400).json({ error: 'Некорректная сумма' });
    u.balance += amount;
    res.json({ balance: u.balance, deposited: u.deposited, withdrawn: u.withdrawn });
});

// Пополнение (ручное подтверждение админом)
app.post('/deposit', (req, res) => {
    const { userId, amount } = req.body;
    const u = getUser(userId);
    if (amount <= 0) return res.status(400).json({ error: 'Некорректная сумма' });
    u.balance += amount;
    u.deposited += amount;
    res.json({ balance: u.balance, deposited: u.deposited, withdrawn: u.withdrawn });
});

// Вывод (с антиминусом: нельзя вывести больше, чем внёс + выиграл)
app.post('/withdraw', (req, res) => {
    const { userId, amount } = req.body;
    const u = getUser(userId);
    if (amount <= 0) return res.status(400).json({ error: 'Некорректная сумма' });
    if (u.balance < amount) return res.status(400).json({ error: 'Недостаточно средств на балансе' });
    // антиминус: сумма вывода не может превышать deposited (внесённое)
    if (amount > u.deposited) {
        return res.status(400).json({ error: 'Вывод не может превышать сумму пополнений' });
    }
    u.balance -= amount;
    u.withdrawn += amount;
    res.json({ balance: u.balance, deposited: u.deposited, withdrawn: u.withdrawn });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
