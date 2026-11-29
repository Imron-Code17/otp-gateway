const express = require('express');
const app = express();

app.use(express.json());

// ──── DAFTARKAN PROVIDER DI SINI ────
const { sendDuniaGames } = require('./providers/duniagames');

const providers = {
    duniagames: sendDuniaGames,
    // Nanti jika ada API baru, tinggal tambah di sini:
    // kredivo: sendKredivo,
    // indosaku: sendIndosaku
};
// ────────────────────────────────────

// Endpoint utama: POST /api/otp/:provider
app.post('/api/otp/:provider', async (req, res) => {
    const { provider } = req.params;
    const { mobile } = req.body;

    // Validasi Input
    if (!mobile) {
        return res.status(400).json({ success: false, message: 'Parameter "mobile" wajib diisi' });
    }

    // Cek apakah provider terdaftar
    if (!providers[provider]) {
        return res.status(404).json({ success: false, message: `Provider '${provider}' tidak ditemukan` });
    }

    try {
        // Jalankan fungsi provider
        const result = await providers[provider](mobile);
        return res.json(result);
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
    }
});

// Health check endpoint
app.get('/', (req, res) => {
    res.json({ status: 'OK', message: 'OTP Proxy API is running' });
});

// Jalankan server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`[+] Server berjalan di port ${PORT}`);
});