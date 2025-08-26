import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API Route to generate article with Ollama
app.post('/api/generate-article', async (req, res) => {
    const { topic } = req.body;

    if (!topic) {
        return res.status(400).json({ error: 'Topic is required.' });
    }
    
    // Ollama's local server address
    const ollamaApiUrl = 'http://localhost:11434/api/generate';
    
    // The name of the model you have pulled in Ollama (e.g., "llama3", "mistral")
    const modelName = "llama3"; 

    const prompt = `You are an expert article writer. Your tone is informative, clear, and engaging. Write a concise and well-structured article about the following topic: "${topic}". The article should be approximately 200-300 words long and suitable for a general audience. Ensure the content is unique and insightful.`;

    const payload = {
        model: modelName,
        prompt: prompt,
        stream: false // We want the full response at once
    };

    try {
        const apiResponse = await fetch(ollamaApiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!apiResponse.ok) {
            const errorBody = await apiResponse.text();
            console.error('Ollama API Error Response:', errorBody);
            throw new Error(`API request failed with status ${apiResponse.status}`);
        }

        const result = await apiResponse.json();
        
        if (result.response) {
            res.json({ article: result.response });
        } else {
            res.status(500).json({ error: 'Failed to generate article from Ollama response.' });
        }

    } catch (error) {
        console.error('Server Error:', error);
        res.status(500).json({ error: 'An internal server error occurred. Is Ollama running?' });
    }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port} and connected to Ollama.`);
});