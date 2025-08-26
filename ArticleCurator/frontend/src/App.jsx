import { useState } from 'react';

function App() {
    const [topic, setTopic] = useState('');
    const [article, setArticle] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [copyButtonText, setCopyButtonText] = useState('Copy');

    const handleGenerate = async () => {
        if (!topic.trim()) {
            setError('Please enter a topic to generate an article.');
            return;
        }

        setIsLoading(true);
        setError('');
        setArticle('');

        try {
            const response = await fetch('http://localhost:3001/api/generate-article', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic }),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok.');
            }

            const data = await response.json();
            setArticle(data.article);

        } catch (err) {
            console.error('API call failed:', err);
            setError('Failed to generate the article. Please check your connection or try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(article).then(() => {
            setCopyButtonText('Copied!');
            setTimeout(() => setCopyButtonText('Copy'), 2000);
        }, (err) => {
            console.error('Failed to copy text: ', err);
            setCopyButtonText('Failed!');
            setTimeout(() => setCopyButtonText('Copy'), 2000);
        });
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 text-gray-800 antialiased">
            <header className="text-center mb-10">
                <div className="flex items-center justify-center gap-3">
                    <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v11.494m0 0a7.5 7.5 0 007.5-7.5H4.5a7.5 7.5 0 007.5 7.5z" />
                        </svg>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">ArticleCurator</h1>
                </div>
                <p className="text-md text-gray-500 mt-3">Crafting brilliant articles from a single idea.</p>
            </header>

            <main className="w-full max-w-2xl mx-auto bg-white/70 main-card p-6 md:p-8 rounded-2xl shadow-xl">
                <div>
                    <label htmlFor="topic-input" className="block text-lg font-semibold text-gray-800 mb-2">Article Topic</label>
                    <p className="text-sm text-gray-500 mb-4">Enter a topic, and our AI will craft a unique article for you.</p>
                    <textarea
                        id="topic-input"
                        rows="3"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="w-full p-3 bg-white/50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 placeholder-gray-400"
                        placeholder="e.g., 'The Future of Renewable Energy' or 'A Beginner's Guide to Mindfulness'"
                    />
                    <button
                        id="generate-btn"
                        onClick={handleGenerate}
                        disabled={isLoading}
                        className="mt-5 w-full btn-gradient text-white font-bold py-3 px-4 rounded-lg shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 transform hover:-translate-y-0.5 flex items-center justify-center disabled:opacity-70 disabled:transform-none disabled:shadow-md"
                    >
                        {isLoading ? (
                            <>
                                <div className="spinner w-5 h-5 rounded-full border-2 mr-3"></div>
                                <span>Generating...</span>
                            </>
                        ) : (
                            <span>Generate Article</span>
                        )}
                    </button>
                </div>

                {error && (
                    <div className="mt-6 p-4 bg-red-100 text-red-700 border border-red-200 rounded-lg">
                        <p>{error}</p>
                    </div>
                )}

                {article && (
                    <div className="mt-8 border-t border-gray-200 pt-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold text-gray-800">Generated Article</h2>
                            <button onClick={copyToClipboard} className="bg-gray-200 text-gray-700 text-sm font-medium py-1.5 px-4 rounded-full hover:bg-gray-300 hover:text-gray-900 transition duration-200 flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                <span>{copyButtonText}</span>
                            </button>
                        </div>
                        <div className="p-5 bg-indigo-50/50 border border-gray-200 rounded-lg text-gray-700 leading-relaxed whitespace-pre-wrap">
                            <p>{article}</p>
                        </div>
                    </div>
                )}
            </main>

            <footer className="text-center mt-10 text-gray-500 text-sm">
                <p>&copy; 2025 ArticleCurator. All Rights Reserved.</p>
            </footer>
        </div>
    );
}

export default App;
