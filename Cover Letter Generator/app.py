from flask import Flask, request, jsonify, render_template
import requests
import fitz  # PyMuPDF
import os

# --- Flask App Setup ---
# The 'template_folder' tells Flask where to look for your HTML file.
app = Flask(__name__, template_folder='templates')


def generate_prompt(resume, job_desc):
    """
    Crafts the detailed prompt for the AI model.
    This is the same prompt engineering logic from before.
    """
    return f"""
You are an expert career coach and professional resume writer. Your task is to write a compelling, professional, and personalized cover letter.

**CONTEXT:**
You will be given a resume and a job description. You must use the information from the resume to show how the candidate is a perfect fit for the role described in the job description.

**RULES:**
1.  **Connect, Don't Just List:** Do NOT simply list the skills from the resume. You MUST explicitly connect the candidate's experiences and skills to the specific requirements and responsibilities in the job description.
2.  **Maintain a Professional Tone:** The tone should be enthusiastic and confident, but professional.
3.  **Structure:** The cover letter must have three short paragraphs: an introduction, a body, and a conclusion.
4.  **Be Concise:** Keep the letter under 300 words.
5.  **No Hallucinations:** Do not invent any skills or experiences not present in the resume.

**HERE IS THE DATA:**

**CANDIDATE'S RESUME:**
---
{resume}
---

**JOB DESCRIPTION:**
---
{job_desc}
---

Now, please generate the cover letter.
"""

# --- API Routes ---

@app.route('/')
def index():
    """Serves the main index.html page when a user visits the root URL."""
    return render_template('index.html')


@app.route('/generate', methods=['POST'])
def generate():
    """
    This is the new backend endpoint that the webpage will call.
    It handles file parsing and the call to the Ollama API.
    """
    print("[SERVER] Received a request to generate a cover letter.")

    # Check if the resume file was uploaded
    if 'resume' not in request.files:
        return jsonify({'error': 'No resume file was uploaded.'}), 400
    
    resume_file = request.files['resume']
    job_description = request.form.get('jobDescription', '')

    if not job_description:
        return jsonify({'error': 'The job description is missing.'}), 400

    # Extract text from the uploaded PDF
    try:
        doc = fitz.open(stream=resume_file.read(), filetype="pdf")
        resume_text = "".join(page.get_text() for page in doc)
        doc.close()
        print("[SERVER] Successfully parsed the PDF resume.")
    except Exception as e:
        print(f"[SERVER] Error parsing PDF: {e}")
        return jsonify({'error': f'Failed to read the PDF file: {e}'}), 500

    prompt = generate_prompt(resume_text, job_description)

    # Call the local Ollama API
    print("[SERVER] Sending prompt to Ollama...")
    try:
        response = requests.post(
            'http://localhost:11434/api/generate',
            json={
                'model': 'gemma:2b',
                'prompt': prompt,
                'stream': False
            },
            timeout=120
        )
        response.raise_for_status()
        response_data = response.json()
        print("[SERVER] Successfully received response from Ollama.")
        
        # Send the generated cover letter back to the frontend
        return jsonify({'cover_letter': response_data['response']})

    except requests.exceptions.RequestException as e:
        print(f"[SERVER] Ollama API Error: {e}")
        return jsonify({'error': f'Could not connect to the Ollama API. Please ensure it is running. Details: {e}'}), 500


# --- Run the Application ---
if __name__ == '__main__':
    # Runs the Flask web server on port 5001
    app.run(debug=True, port=5001)
