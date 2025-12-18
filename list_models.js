const https = require('https');
require('dotenv').config();

const key = process.env.GEMINI_API_KEY;
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

https.get(url, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            if (json.models) {
                const names = json.models.map(m => m.name);
                console.log("All Models:", names);
                const flash = names.filter(n => n.includes('flash'));
                console.log("Flash Models:", flash);
            } else {
                console.log("No models found or error:", json);
            }
        } catch (e) {
            console.error("Parse error:", e);
        }
    });
});
