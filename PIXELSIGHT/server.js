const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdf = require('pdf-parse');
const axios = require('axios');

const app = express();
const port = 5001; // Port for the backend server

// Middleware
app.use(cors()); // Allow requests from the React frontend
app.use(express.json());

// Set up multer for handling in-memory file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// --- The Main API Endpoint ---
app.post('/api/generate', upload.single('resume'), async (req, res) => {
    // 1. Validate inputs
    if (!req.file) {
        return res.status(400).json({ error: 'No resume file uploaded.' });
    }
    const { jobDescription } = req.body;
    if (!jobDescription) {
        return res.status(400).json({ error: 'Job description is missing.' });
    }

    try {
        // 2. Extract text from the uploaded PDF buffer
        const pdfBuffer = req.file.buffer;
        const data = await pdf(pdfBuffer);
        const resumeText = data.text;

        // 3. Construct the prompt for the AI model
        const prompt = `
            You are an expert career coach. Your task is to write a compelling, professional, and personalized cover letter.
            
            CONTEXT:
            Use the information from the resume to show how the candidate is a perfect fit for the role described in the job description.

            RULES:
            1.  **Connect, Don't Just List:** Do NOT simply list skills. Explicitly connect the candidate's experiences to the job's requirements. Use phrases like "In my role at [Company], I accomplished [task], which directly aligns with your need for [requirement]."
            2.  **Structure:** The cover letter must have three short paragraphs: an introduction, a body, and a conclusion.
            3.  **Concise:** Keep the letter under 300 words.
            4.  **No Hallucinations:** Do not invent skills or experiences not present in the resume.

            HERE IS THE DATA:

            CANDIDATE'S RESUME:
            ---
            ${resumeText}
            ---

            JOB DESCRIPTION:
            ---
            ${jobDescription}
            ---

            Now, please generate the cover letter.
        `;
        
        // 4. Call the Ollama API
        console.log("Sending prompt to Ollama...");
        const ollamaResponse = await axios.post('http://localhost:11434/api/generate', {
            model: 'gemma:2b',
            prompt: prompt,
            stream: false
        });
        
        console.log("Received response from Ollama.");
        
        // 5. Send the generated letter back to the frontend
        res.json({ coverLetter: ollamaResponse.data.response });

    } catch (error) {
        console.error('Error processing request:', error.message);
        // Forward Ollama's error if available, otherwise send a generic message
        if (error.response) {
            res.status(error.response.status).json({ error: `Ollama API Error: ${error.response.data.error}` });
        } else if (error.code === 'ECONNREFUSED') {
             res.status(500).json({ error: 'Could not connect to Ollama. Make sure it is running.' });
        }
        else {
            res.status(500).json({ error: 'Failed to generate cover letter.' });
        }
    }
});

app.listen(port, () => {
    console.log(`Backend server is running at http://localhost:${port}`);
});
