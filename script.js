const API_BASE = 'http://localhost:3000/api';

// Navigation
document.querySelectorAll('.nav-links li').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.nav-links li').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(tab.dataset.tab).classList.add('active');
    });
});

// Helper to display results
function showResult(elementId, html) {
    document.getElementById(elementId).innerHTML = html;
}

function showError(elementId, msg) {
    document.getElementById(elementId).innerHTML = `<div style="color: #ff4444;">Error: ${msg}</div>`;
}

// Helper to display generic AI result
function showAIResult(elementId, data) {
    const color = data.risk_score > 70 ? '#ff4444' : (data.risk_score > 30 ? '#ffbb33' : '#00C851');
    const safeText = data.safe ? "Safe" : "Suspicious/Malicious";

    document.getElementById(elementId).innerHTML = `
        <div style="border-left: 4px solid ${color}; padding-left: 10px;">
            <h3 style="color: ${color}">Risk Score: ${data.risk_score}/100 (${safeText})</h3>
            <p>${data.summary}</p>
        </div>
    `;
}

// 1. Website Scanner
document.getElementById('scan-url-btn').addEventListener('click', async () => {
    const url = document.getElementById('url-input').value;
    const resDiv = 'url-result';
    showResult(resDiv, 'AI is analyzing URL...');

    try {
        const res = await fetch(`${API_BASE}/scan/url`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        showAIResult(resDiv, data);
    } catch (e) {
        showError(resDiv, e.message);
    }
});

// 2. Threat Scanner
document.getElementById('scan-threat-btn').addEventListener('click', async () => {
    const input = document.getElementById('threat-input').value;
    const type = document.getElementById('threat-type').value;
    const resDiv = 'threat-result';
    showResult(resDiv, 'AI is analyzing threat...');

    try {
        const res = await fetch(`${API_BASE}/scan/threat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ input, type })
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        showAIResult(resDiv, data);
    } catch (e) {
        showError(resDiv, e.message);
    }
});

// 3. File Scanner
document.getElementById('scan-file-btn').addEventListener('click', async () => {
    const fileInput = document.getElementById('file-input');
    const file = fileInput.files[0];
    const resDiv = 'file-result';

    if (!file) {
        showError(resDiv, 'Please select a file first.');
        return;
    }

    showResult(resDiv, 'Uploading and Analyzing with AI...');

    const formData = new FormData();
    formData.append('file', file);

    try {
        const res = await fetch(`${API_BASE}/scan/file`, {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        showAIResult(resDiv, data);
    } catch (e) {
        showError(resDiv, e.message);
    }
});

// 3. Phishing AI
document.getElementById('scan-email-btn').addEventListener('click', async () => {
    const text = document.getElementById('email-input').value;
    const resDiv = 'email-result';
    showResult(resDiv, 'AI is analyzing...');

    try {
        const res = await fetch(`${API_BASE}/analyze/email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        const color = data.score > 70 ? '#ff4444' : (data.score > 30 ? '#ffbb33' : '#00C851');
        showResult(resDiv, `
            <div style="border-left: 4px solid ${color}; padding-left: 10px;">
                <h3 style="color: ${color}">Risk Score: ${data.score}/100</h3>
                <p>${data.summary}</p>
                <ul>${data.indicators ? data.indicators.map(i => `<li>${i}</li>`).join('') : ''}</ul>
            </div>
        `);
    } catch (e) {
        showError(resDiv, e.message);
    }
});

// 4. Password Generator
document.getElementById('gen-pass-btn').addEventListener('click', () => {
    const len = document.getElementById('pass-len').value;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+';
    let pass = '';
    for (let i = 0; i < len; i++) {
        pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    document.getElementById('generated-pass').value = pass;
});

document.getElementById('pass-len').addEventListener('input', (e) => {
    document.getElementById('pass-len-val').innerText = e.target.value;
});

// 5. Daily Tip
async function loadTip() {
    try {
        const res = await fetch(`${API_BASE}/tips`);
        const data = await res.json();
        if (data.tip) document.getElementById('daily-tip').innerText = data.tip;
    } catch (e) {
        document.getElementById('daily-tip').innerText = "Stay safe online! (Server not connected)";
    }
}
// 6. Security Guide
document.getElementById('guide-ask-btn').addEventListener('click', async () => {
    const question = document.getElementById('guide-input').value;
    const resDiv = 'guide-result';
    showResult(resDiv, 'AI is parsing your question...');

    try {
        const res = await fetch(`${API_BASE}/guide`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question })
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        showResult(resDiv, `
            <div style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 8px; margin-top: 10px;">
                <h4 style="color: #33b5e5; margin-bottom: 5px;">Answer:</h4>
                <p>${data.answer}</p>
            </div>
        `);
    } catch (e) {
        showError(resDiv, e.message);
    }
});

loadTip();
