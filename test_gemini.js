require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function test() {
    const modelName = "gemini-flash-latest";
    console.log(`Testing with model: ${modelName}`);
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: modelName });

        const result = await model.generateContent("Hello?");
        const response = await result.response;
        console.log("Response received:", response.text());
        console.log("SUCCESS");
    } catch (e) {
        console.error("FAILURE:", e.message);
    }
}

test();
