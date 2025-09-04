import React, { useState, useRef } from 'react';
import axios from 'axios';

// --- Helper Component for Icons ---
const Icon = ({ path, className = "w-6 h-6" }: { path: string, className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d={path} />
    </svg>
);

// --- Main App Component ---
function App() {
    const [jobDescription, setJobDescription] = useState('');
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [generatedLetter, setGeneratedLetter] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            setResumeFile(event.target.files[0]);
            setError(''); // Clear error on new file selection
        }
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!resumeFile || !jobDescription) {
            setError('Please upload a resume and paste a job description.');
            return;
        }

        setIsLoading(true);
        setError('');
        setGeneratedLetter('');

        const formData = new FormData();
        formData.append('resume', resumeFile);
        formData.append('jobDescription', jobDescription);

        try {
            const response = await axios.post('http://localhost:5001/api/generate', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setGeneratedLetter(response.data.coverLetter);
        } catch (err: any) {
            const errorMessage = err.response?.data?.error || 'An unexpected error occurred.';
            setError(errorMessage);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDownload = () => {
        const blob = new Blob([generatedLetter], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'cover-letter.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center font-sans p-4">
            <div className="w-full max-w-6xl mx-auto">
                <header className="text-center mb-10">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
                        AI Cover Letter Generator
                    </h1>
                    <p className="text-gray-600 mt-2">Create a personalized cover letter in seconds using your local AI.</p>
                </header>

                <main className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
                    {/* --- Left Side: Inputs --- */}
                    <div className="flex flex-col space-y-6">
                        <div>
                            <label className="text-lg font-semibold text-gray-700 mb-2 block">1. Upload Your Resume</label>
                            <input type="file" accept=".pdf" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full bg-white border-2 border-dashed border-gray-300 hover:border-blue-500 transition-colors text-gray-600 font-semibold py-3 px-4 rounded-lg flex items-center justify-center space-x-2"
                            >
                                <Icon path="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                <span>{resumeFile ? resumeFile.name : 'Select PDF File'}</span>
                            </button>
                        </div>
                        <div>
                            <label htmlFor="job-desc" className="text-lg font-semibold text-gray-700 mb-2 block">2. Paste Job Description</label>
                            <textarea
                                id="job-desc"
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                                placeholder="Paste the full job description here..."
                                className="w-full h-60 bg-white border border-gray-300 rounded-lg p-4 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
                            ></textarea>
                        </div>
                        <button
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className="w-full bg-blue-600 hover:bg-blue-700 transition-colors text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Generating...</span>
                                </>
                            ) : (
                                <>
                                    <Icon path="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
                                    <span>Generate Cover Letter</span>
                                </>
                            )}
                        </button>
                    </div>

                    {/* --- Right Side: Output --- */}
                    <div className="flex flex-col">
                        <div className="flex justify-between items-center mb-2">
                             <label className="text-lg font-semibold text-gray-700">3. Your Generated Letter</label>
                             {generatedLetter && !isLoading && (
                                <button onClick={handleDownload} className="text-sm bg-gray-600 hover:bg-gray-700 transition-colors text-white font-semibold py-1 px-3 rounded-lg flex items-center space-x-1">
                                    <Icon path="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" className="w-4 h-4" />
                                    <span>Download</span>
                                </button>
                             )}
                        </div>
                        <div className="w-full h-96 bg-gray-50 border border-gray-300 rounded-lg p-4 overflow-y-auto whitespace-pre-wrap text-gray-800">
                            {error && <div className="text-red-600 font-medium">{error}</div>}
                            {isLoading ? <span className="text-gray-500">The AI is thinking... Please wait.</span> : generatedLetter || <span className="text-gray-500">Your cover letter will appear here...</span>}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default App;

