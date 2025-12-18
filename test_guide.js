require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGuide() {
    console.log("Testing Security Guide API Logic...");
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

        const question = "Is public WiFi safe?";
        const prompt = `You are a helpful cybersecurity expert. Answer this user question simply and concisely (max 3 sentences): "${question}"`;

        console.log(`Asking: "${question}"`);
        const result = await model.generateContent(prompt);
        const answer = result.response.text();

        console.log("Answer:", answer);
        console.log("SUCCESS");
    } catch (e) {
        console.error("FAILURE:", e);
    }
}

testGuide();
