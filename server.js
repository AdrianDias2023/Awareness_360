require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname));

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper function for Gemini Analysis
async function analyzeWithGemini(prompt) {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    // Clean up markdown
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
}

// --- Routes ---

// 1. Website Scanner (Gemini)
app.post('/api/scan/url', async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    try {
        const prompt = `Analyze this URL for safety: "${url}". 
        Provide a JSON response with:
        - risk_score: 0 (safe) to 100 (dangerous)
        - summary: Brief explanation.
        - safe: boolean`;

        const data = await analyzeWithGemini(prompt);
        res.json(data);
    } catch (error) {
        console.error('Gemini URL Scan Error:', error);
        res.status(500).json({ error: 'Scan failed' });
    }
});

// 2. Threat Scanner (Gemini)
app.post('/api/scan/threat', async (req, res) => {
    const { input, type } = req.body;

    try {
        const prompt = `Analyze this ${type} for cybersecurity reputation: "${input}". 
        Provide a JSON response with:
        - risk_score: 0 (safe) to 100 (dangerous)
        - summary: Brief explanation.
        - safe: boolean`;

        const data = await analyzeWithGemini(prompt);
        res.json(data);
    } catch (error) {
        console.error('Gemini Threat Scan Error:', error);
        res.status(500).json({ error: 'Scan failed' });
    }
});

// 3. Phishing Email Finder (Gemini)
app.post('/api/analyze/email', async (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Email text is required' });

    try {
        const prompt = `Analyze this email for phishing: "${text}". 
        Provide a JSON response with:
        - risk_score: 0-100
        - summary: Brief explanation.
        - indicators: list of suspicious elements.`;

        const data = await analyzeWithGemini(prompt);
        res.json(data);
    } catch (error) {
        console.error('Gemini Email Scan Error:', error);
        res.status(500).json({ error: 'Analysis failed' });
    }
});

// 4. Security Tips (Gemini)
app.get('/api/tips', async (req, res) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const prompt = "Give me one unique, actionable cybersecurity tip (max 50 words).";
        const result = await model.generateContent(prompt);
        res.json({ tip: result.response.text() });
    } catch (error) {
        res.status(500).json({ error: 'Failed to get tip' });
    }
});

// 5. File Scanner (Gemini)
app.post('/api/scan/file', upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    try {
        const filePath = req.file.path;
        // Read first 2KB for context if text-based, or just use metadata
        let fileContent = "";
        try {
            const data = fs.readFileSync(filePath, { encoding: 'utf8', flag: 'r' });
            fileContent = data.substring(0, 2000); // Limit to 2000 chars
        } catch (e) {
            fileContent = "[Binary or unreadable file content]";
        }

        const prompt = `Analyze this file for risk.
        Filename: ${req.file.originalname}
        Size: ${req.file.size} bytes
        Content Snippet: "${fileContent}"
        
        Provide a JSON response with:
        - risk_score: 0-100
        - summary: Brief assessment based on name/content.
        - safe: boolean`;

        const data = await analyzeWithGemini(prompt);

        // Cleanup
        fs.unlinkSync(filePath);
        res.json(data);

    } catch (error) {
        console.error('Gemini File Scan Error:', error);
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).json({ error: 'File scan failed' });
    }
});

// 6. Security Guide Assistant (Gemini)
app.post('/api/guide', async (req, res) => {
    const { question } = req.body;
    if (!question) return res.status(400).json({ error: 'Question is required' });

    try {
        const prompt = `You are a helpful cybersecurity expert. Answer this user question simply and concisely (max 3 sentences): "${question}"`;

        // Use direct generation for simple text response (no JSON parsing needed for this simple case)
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const result = await model.generateContent(prompt);
        const answer = result.response.text();

        res.json({ answer });
    } catch (error) {
        console.error('Gemini Guide Error:', error);
        res.status(500).json({ error: `Failed to get answer: ${error.message}` });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});