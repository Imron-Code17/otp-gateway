const { exec } = require('child_process');
const crypto = require('crypto');

async function sendDuniaGames(mobile) {
    // 1. Format Nomor HP
    let cleanPhone = mobile.replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = cleanPhone.substring(1);
    else if (cleanPhone.startsWith('62')) cleanPhone = cleanPhone.substring(2);
    
    const phonePlus = `+62${cleanPhone}`;
    const phone62 = `62${cleanPhone}`;
    
    // 2. Generate Device ID (UUID)
    const deviceId = crypto.randomUUID();
    
    // 3. Susun Payload JSON (Padat tanpa spasi)
    const payload = `{"phoneNumber":"${phonePlus}","userName":"${phone62}"}`;

    // 4. Perintah cURL (Agar lolos TLS Fingerprint Cloudflare)
    const curlCmd = `curl -s -X POST 'https://api.duniagames.co.id/api/user/api/v2/user/send-otp' \
    -H 'Content-Type: application/json' \
    -H 'Origin: https://duniagames.co.id' \
    -H 'Referer: https://duniagames.co.id/' \
    -H 'x-device: ${deviceId}' \
    --data-raw '${payload}'`;

    return new Promise((resolve) => {
        // Eksekusi cURL
        exec(curlCmd, (error, stdout, stderr) => {
            if (error) {
                return resolve({ success: false, provider: 'duniagames', message: 'cURL execution error', raw: stderr });
            }
            
            // 5. Parsing Response
            try {
                const parsed = JSON.parse(stdout);
                if (parsed.code === 0 || String(parsed.message).toLowerCase().includes('success')) {
                    return resolve({ success: true, provider: 'duniagames', message: 'OTP Sent Successfully', raw: parsed });
                }
                return resolve({ success: false, provider: 'duniagames', message: 'Rejected by server', raw: parsed });
            } catch (e) {
                // Jika respons bukan JSON (berarti diblokir Cloudflare HTML)
                return resolve({ success: false, provider: 'duniagames', message: 'Blocked by WAF (HTML response)', raw: stdout.substring(0, 100) });
            }
        });
    });
}

module.exports = { sendDuniaGames };