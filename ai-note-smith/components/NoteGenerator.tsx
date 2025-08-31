import React, { useState, useCallback, DragEvent, useEffect, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { NoteStyle, NoteContent, NoteBlock, NoteSpan } from '../types';
import { NOTE_STYLES } from '../constants';
import { generateNotesFromText } from '../services/geminiService';
import { Spinner } from './Spinner';
import { CopyButton } from './CopyButton';
import { Alert } from './Alert';
import { SummaryIcon, BulletPointsIcon, KeyTakeawaysIcon, QAFormatIcon, ExplanatoryIcon, ClearIcon, UploadIcon, NotesPlaceholderIcon, MicrophoneIcon, InvalidFileIcon, DownloadIcon, StyledDownloadIcon, EnterFocusIcon, ExitFocusIcon, FontSizeIncreaseIcon, FontSizeDecreaseIcon } from './Icons';
import { NoteRenderer } from './NoteRenderer';
import { NoteThemeSelector } from './NoteThemeSelector';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@4.5.136/build/pdf.worker.min.mjs`;

const NOTE_STYLE_ICONS: Record<NoteStyle, React.FC> = {
    [NoteStyle.SUMMARY]: SummaryIcon,
    [NoteStyle.BULLET_POINTS]: BulletPointsIcon,
    [NoteStyle.KEY_TAKEAWAYS]: KeyTakeawaysIcon,
    [NoteStyle.QA_FORMAT]: QAFormatIcon,
    [NoteStyle.EXPLANATORY]: ExplanatoryIcon,
};

const LOADING_MESSAGES = [
    "AI is crafting your notes...",
    "Distilling the key points...",
    "Structuring the information...",
    "Just a moment longer...",
    "Analyzing document structure...",
    "Extracting textual data..."
];

const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
const isSpeechRecognitionSupported = !!SpeechRecognitionAPI;

const extractTextFromPdf = async (file: File): Promise<string> => {
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
        reader.onload = async (event) => {
            if (!event.target?.result) {
                return reject(new Error("Failed to read file."));
            }
            try {
                const pdf = await pdfjsLib.getDocument(event.target.result as ArrayBuffer).promise;
                let content = '';
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    content += textContent.items.map(item => 'str' in item ? item.str : '').join(' ');
                    content += '\n'; 
                }
                resolve(content);
            } catch (error) {
                console.error("Error parsing PDF:", error);
                reject(new Error("Could not parse the PDF file. It might be corrupted or protected."));
            }
        };
        reader.onerror = () => reject(new Error("Error reading file."));
        reader.readAsArrayBuffer(file);
    });
};

const convertSpansToText = (spans?: NoteSpan[]): string => {
    if (!Array.isArray(spans)) return '';
    return spans.map(s => s.text).join('');
};

const convertNoteToText = (note: NoteContent): string => {
    let text = `${note.title}\n\n`;
    if (!Array.isArray(note.blocks)) return text;

    note.blocks.forEach(block => {
        if (block.content) {
            text += convertSpansToText(block.content) + '\n\n';
        } else if (block.items) {
            block.items.forEach(item => {
                text += `- ${convertSpansToText(item)}\n`;
            });
            text += '\n';
        } else if (block.question) { // Handle Q&A types
            text += `Q: ${convertSpansToText(block.question)}\n`;
            if (block.answer) {
                text += `A: ${convertSpansToText(block.answer)}\n\n`;
            } else if (Array.isArray(block.options)) {
                block.options.forEach((opt, idx) => {
                    text += `- ${opt}${idx === block.correctOptionIndex ? ' (Correct)' : ''}\n`;
                });
                text += '\n';
            }
        }
    });
    return text;
};

const convertNoteToMarkdown = (note: NoteContent): string => {
    let md = `# ${note.title}\n\n`;
    if (!Array.isArray(note.blocks)) return md;

    note.blocks.forEach(block => {
        switch (block.type) {
            case 'heading1':
                md += `## ${convertSpansToText(block.content)}\n\n`;
                break;
            case 'heading2':
                md += `### ${convertSpansToText(block.content)}\n\n`;
                break;
            case 'paragraph':
                if (Array.isArray(block.content)) {
                    md += block.content.map(span => {
                        if (span.type === 'bold' || span.type === 'keyword' || span.type === 'highlight') {
                            return `**${span.text}**`;
                        }
                        return span.text;
                    }).join('') + '\n\n';
                }
                break;
            case 'quote':
                 md += `> ${convertSpansToText(block.content)}\n\n`;
                 break;
            case 'bullet_list':
                if (Array.isArray(block.items)) {
                    block.items.forEach(item => {
                        md += `* ${convertSpansToText(item)}\n`;
                    });
                    md += '\n';
                }
                break;
            case 'long_answer_question':
                md += `**Q: ${convertSpansToText(block.question)}**\n\n`;
                md += `**A:** ${convertSpansToText(block.answer)}\n\n`;
                break;
            case 'mcq':
                md += `**Q: ${convertSpansToText(block.question)}**\n\n`;
                if (Array.isArray(block.options)) {
                    block.options.forEach((option, index) => {
                        md += `* ${option}${index === block.correctOptionIndex ? ' (Correct)' : ''}\n`;
                    });
                    md += '\n';
                }
                break;
        }
    });
    return md;
};

const getStylingCss = (theme: string) => {
    // This function now just extracts the styles from the main document
    // to ensure the downloaded file perfectly matches what the user sees.
    const styleSheets = Array.from(document.styleSheets);
    let cssText = '';

    const fontLinks = `
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
      <link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
      <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet">
      <link href="https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;700&display=swap" rel="stylesheet">
      <link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;600;700;900&display=swap" rel="stylesheet">
    `;

    styleSheets.forEach(sheet => {
      try {
        if (sheet.cssRules) {
          Array.from(sheet.cssRules).forEach(rule => {
            cssText += rule.cssText;
          });
        }
      } catch (e) {
        console.warn("Could not read CSS rules from stylesheet", e);
      }
    });

    const bodyClass = theme === 'dark' ? 'dark' : '';
    const bodyStyles = theme === 'dark' 
      ? `background-color: #0f172a; color: #cbd5e1;`
      : `background-color: #ffffff; color: #334155;`;

    return `
      ${fontLinks}
      <style>
        body { padding: 2rem; margin: 0; ${bodyStyles} }
        ${cssText}
      </style>
    `;
};

interface NoteGeneratorProps {
  theme: string;
  isFocusMode: boolean;
  setIsFocusMode: (isFocusMode: boolean) => void;
}

export const NoteGenerator: React.FC<NoteGeneratorProps> = ({ theme, isFocusMode, setIsFocusMode }) => {
    const [inputText, setInputText] = useState<string>('');
    const [generatedNotes, setGeneratedNotes] = useState<NoteContent | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [activeStyle, setActiveStyle] = useState<NoteStyle>(NoteStyle.BULLET_POINTS);
    const [fileName, setFileName] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [isDragValid, setIsDragValid] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>(LOADING_MESSAGES[0]);
    const [showResult, setShowResult] = useState<boolean>(false);
    const [isRecording, setIsRecording] = useState<boolean>(false);
    const [noteTheme, setNoteTheme] = useState<string>('professional');
    const [focusFontSize, setFocusFontSize] = useState(0); // Range from -2 to 4

    const intervalRef = useRef<number | null>(null);
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const dragCounter = useRef(0);
    const noteContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && isFocusMode) {
                setIsFocusMode(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isFocusMode, setIsFocusMode]);
    
    useEffect(() => {
        if (!isFocusMode) {
            const timer = setTimeout(() => setFocusFontSize(0), 300);
            return () => clearTimeout(timer);
        }
    }, [isFocusMode]);

    useEffect(() => {
        if (isLoading) {
            intervalRef.current = window.setInterval(() => {
                setLoadingMessage(prev => {
                    const currentIndex = LOADING_MESSAGES.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % LOADING_MESSAGES.length;
                    return LOADING_MESSAGES[nextIndex];
                });
            }, 2500);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            setLoadingMessage(LOADING_MESSAGES[0]);
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isLoading]);
    
    useEffect(() => {
        if(generatedNotes) {
            const timer = setTimeout(() => setShowResult(true), 100);
            return () => clearTimeout(timer);
        } else {
            setShowResult(false);
        }
    }, [generatedNotes]);

    const handleFileDrop = async (file: File) => {
        if (isRecording) {
            recognitionRef.current?.stop();
        }
        setError(null);
        setFileName(file.name);

        if (file.type === 'text/plain') {
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;
                setInputText(text);
            };
            reader.readAsText(file);
        } else if (file.type === 'application/pdf') {
            setIsLoading(true);
            setLoadingMessage("Extracting text from PDF...");
            try {
                const text = await extractTextFromPdf(file);
                setInputText(text);
            } catch (err: any) {
                setError(err.message || 'Failed to extract text from PDF.');
                setFileName(null);
            } finally {
                setIsLoading(false);
            }
        } else {
            setError('Please upload a valid .txt or .pdf file.');
            setFileName(null);
        }
    };
    
    const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current++;
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
            setIsDragging(true);
            const item = e.dataTransfer.items[0];
            const isValid = item.kind === 'file' && (item.type === 'text/plain' || item.type === 'application/pdf');
            setIsDragValid(isValid);
        }
    };
    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };
    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current--;
        if (dragCounter.current === 0) {
            setIsDragging(false);
            setIsDragValid(false);
        }
    };
    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        setIsDragValid(false);
        dragCounter.current = 0;
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFileDrop(e.dataTransfer.files[0]);
            e.dataTransfer.clearData();
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (isRecording) {
                recognitionRef.current?.stop();
            }
            handleFileDrop(file);
        }
        event.target.value = '';
    };

    const clearInput = () => {
        if (isRecording) {
            recognitionRef.current?.stop();
        }
        setInputText('');
        setFileName(null);
        setError(null);
    };

    const handleToggleRecording = useCallback(() => {
        if (!isSpeechRecognitionSupported) {
            setError("Voice recognition is not supported in this browser. Please try the latest version of Chrome or Safari.");
            return;
        }

        if (isRecording) {
            recognitionRef.current?.stop();
            return;
        }
        
        const recognition = new SpeechRecognitionAPI();
        recognitionRef.current = recognition;
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        const textBeforeRecording = inputText;

        recognition.onstart = () => {
            setIsRecording(true);
            setError(null);
            setFileName(null);
        };

        recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }
            setInputText(textBeforeRecording + (textBeforeRecording.trim() ? ' ' : '') + finalTranscript + interimTranscript);
        };

        recognition.onerror = (event) => {
            if (event.error === 'not-allowed') {
                setError("Microphone access was denied. Please allow microphone access in your browser settings to use this feature.");
            } else {
                setError(`Voice recognition error: ${event.error}`);
            }
            setIsRecording(false);
        };

        recognition.onend = () => {
            setIsRecording(false);
        };
        
        recognition.start();

    }, [isRecording, inputText]);

    const handleSubmit = useCallback(async () => {
        if (isRecording) {
            recognitionRef.current?.stop();
        }
        if (!inputText.trim()) {
            setError('Please enter some text or upload a file to generate notes.');
            return;
        }
        setError(null);
        setIsLoading(true);
        setGeneratedNotes(null);

        try {
            const notes = await generateNotesFromText(inputText, activeStyle);
            setGeneratedNotes(notes);
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [inputText, activeStyle, isRecording]);

    const handleMarkdownDownload = () => {
        if (!generatedNotes) return;
        const markdownContent = convertNoteToMarkdown(generatedNotes);
        const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ai-notes-${activeStyle.replace(' ', '-').toLowerCase()}.md`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleStyledDownload = () => {
        if (!generatedNotes || !noteContainerRef.current) return;

        const notesHtml = noteContainerRef.current.innerHTML;
        const cssStyles = getStylingCss(theme);

        const fullHtml = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>AI Generated Notes</title>
                ${cssStyles}
            </head>
            <body class="${theme === 'dark' ? 'dark' : ''}">
                ${notesHtml}
            </body>
            </html>
        `;

        const blob = new Blob([fullHtml.trim()], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `styled-ai-notes.html`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };


    return (
        <div className={`grid ${isFocusMode ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'} gap-8 lg:gap-12 transition-all duration-300 ${isFocusMode ? 'h-full' : ''}`}>
            {/* Input Section */}
            {!isFocusMode && (
                <div className="space-y-6">
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-slate-200/80 dark:border-slate-700/80">
                        <h2 className="text-xl font-semibold mb-1 text-slate-700 dark:text-slate-200">1. Source Content</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Paste text, dictate, or drag & drop a .txt or .pdf file.</p>
                        
                        <div 
                          className="relative"
                          onDragEnter={handleDragEnter}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                        >
                          <textarea
                              value={inputText}
                              onChange={(e) => {
                                  setInputText(e.target.value);
                                  if (!isRecording) setFileName(null);
                              }}
                              placeholder="Paste your text here or use the dictate button..."
                              className="w-full h-64 p-4 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700/50 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-150 resize-y custom-scrollbar"
                              aria-label="Source content input"
                          />
                          {isDragging && (
                              <div className={`absolute inset-0 rounded-lg flex flex-col items-center justify-center pointer-events-none border-2 border-dashed transition-colors duration-200
                                  ${isDragValid 
                                      ? 'bg-sky-500/20 border-sky-500' 
                                      : 'bg-red-500/20 border-red-500'
                                  }`}
                              >
                                {isDragValid ? (
                                    <>
                                        <UploadIcon />
                                        <p className="font-medium text-sky-600 dark:text-sky-300 mt-2">Drop your .txt or .pdf file</p>
                                    </>
                                ) : (
                                    <>
                                        <InvalidFileIcon />
                                        <p className="font-medium text-red-600 dark:text-red-300 mt-2">Invalid file type. Only .txt or .pdf accepted.</p>
                                    </>
                                )}
                              </div>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between text-sm">
                            <span className="text-slate-500 dark:text-slate-400">{inputText.length} characters</span>
                            <div className="flex items-center gap-4">
                                <label htmlFor="file-upload" className="cursor-pointer font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300">
                                Upload a file
                                </label>
                                <input id="file-upload" name="file-upload" type="file" className="sr-only" accept=".txt,.pdf" onChange={handleFileChange} />
                                
                                <button
                                    onClick={handleToggleRecording}
                                    disabled={!isSpeechRecognitionSupported}
                                    aria-label={isRecording ? 'Stop recording' : 'Start recording'}
                                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-800 focus:ring-sky-500 ${isRecording ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'} disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                    {isRecording && <span className="absolute -top-1 -right-1 flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span></span>}
                                    <MicrophoneIcon />
                                    <span>{isRecording ? 'Recording...' : 'Dictate'}</span>
                                </button>
                            </div>
                        </div>
                        {fileName && (
                          <div className="mt-3 flex items-center justify-between bg-sky-50 dark:bg-sky-900/50 text-sky-800 dark:text-sky-200 text-sm px-3 py-2 rounded-lg">
                            <span className="font-medium truncate">{fileName}</span>
                            <button onClick={clearInput} className="ml-2 p-1 rounded-full hover:bg-sky-200 dark:hover:bg-sky-700" aria-label="Clear uploaded file">
                              <ClearIcon/>
                            </button>
                          </div>
                        )}
                    </div>

                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-slate-200/80 dark:border-slate-700/80">
                        <h2 className="text-xl font-semibold mb-4 text-slate-700 dark:text-slate-200">2. Select Note Style</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {NOTE_STYLES.map((style) => {
                                const Icon = NOTE_STYLE_ICONS[style];
                                return (
                                    <button
                                        key={style}
                                        onClick={() => setActiveStyle(style)}
                                        className={`flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-800 focus:ring-sky-500 ${
                                            activeStyle === style
                                                ? 'bg-sky-500 text-white shadow-md'
                                                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-sky-100 dark:hover:bg-slate-600'
                                        }`}
                                    >
                                        <Icon />
                                        <span>{style}</span>
                                    </button>
                                )}
                            )}
                        </div>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={isLoading || !inputText.trim()}
                        className="w-full flex justify-center items-center gap-2 px-6 py-4 border border-transparent text-base font-medium rounded-xl shadow-lg text-white bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-600 hover:to-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] active:scale-100"
                    >
                        {isLoading ? <Spinner small={true} /> : '✨'}
                        {isLoading ? 'Generating...' : 'Generate Notes'}
                    </button>
                </div>
            )}

            {/* Output Section */}
            <div className={`bg-white/80 dark:bg-gradient-to-br dark:from-slate-900 dark:to-slate-950 backdrop-blur-lg p-6 rounded-2xl shadow-lg dark:shadow-2xl border border-slate-200/80 dark:border-slate-700/80 relative flex flex-col ${isFocusMode ? 'h-full' : 'min-h-[500px]'}`}>
                 <div className="flex justify-between items-start mb-4 pb-4 border-b border-slate-200 dark:border-slate-700 gap-4">
                    <div className="flex-grow">
                        <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Generated Notes</h2>
                         {generatedNotes && !isLoading && <NoteThemeSelector currentTheme={noteTheme} onThemeChange={setNoteTheme} />}
                    </div>
                    {generatedNotes && !isLoading && (
                        <div className="flex items-center flex-shrink-0 gap-2">
                            {!isFocusMode ? (
                                <>
                                    <button
                                        onClick={handleStyledDownload}
                                        className="inline-flex items-center gap-2 px-3 py-1.5 border text-sm font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900 focus:ring-sky-500 transition-all duration-200 bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 border-slate-300 dark:border-slate-600"
                                        aria-label="Download styled notes as HTML"
                                    >
                                        <StyledDownloadIcon />
                                        <span>Styled HTML</span>
                                    </button>
                                    <button
                                        onClick={handleMarkdownDownload}
                                        className="inline-flex items-center gap-2 px-3 py-1.5 border text-sm font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900 focus:ring-sky-500 transition-all duration-200 bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 border-slate-300 dark:border-slate-600"
                                        aria-label="Download notes as Markdown"
                                    >
                                        <DownloadIcon />
                                        <span>Markdown</span>
                                    </button>
                                    <CopyButton textToCopy={convertNoteToText(generatedNotes)} />
                                    <button
                                        onClick={() => setIsFocusMode(true)}
                                        className="inline-flex items-center justify-center p-2.5 border rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900 focus:ring-sky-500 transition-all duration-200 bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:scale-110 hover:shadow-md active:scale-100"
                                        aria-label="Enter Focus Mode"
                                    >
                                        <EnterFocusIcon />
                                    </button>
                                </>
                            ) : (
                                <div className="flex items-center gap-1 bg-slate-200/80 dark:bg-slate-900/70 backdrop-blur-sm p-1 rounded-full shadow-lg border border-slate-300/50 dark:border-slate-700/50">
                                    <div className="flex items-center px-1">
                                        <button
                                            onClick={() => setFocusFontSize(s => Math.max(s - 1, -2))}
                                            disabled={focusFontSize <= -2}
                                            className="p-2 rounded-full text-slate-700 dark:text-slate-300 hover:bg-slate-400/20 dark:hover:bg-slate-700/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                            aria-label="Decrease font size"
                                        >
                                            <FontSizeDecreaseIcon />
                                        </button>
                                        <button
                                            onClick={() => setFocusFontSize(s => Math.min(s + 1, 4))}
                                            disabled={focusFontSize >= 4}
                                            className="p-2 rounded-full text-slate-700 dark:text-slate-300 hover:bg-slate-400/20 dark:hover:bg-slate-700/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                            aria-label="Increase font size"
                                        >
                                            <FontSizeIncreaseIcon />
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => setIsFocusMode(false)}
                                        className="p-2 rounded-full bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-200 focus:outline-none ring-2 ring-sky-500 transition-all shadow-md"
                                        aria-label="Exit Focus Mode"
                                    >
                                        <ExitFocusIcon />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center">
                            <Spinner />
                            <p className="mt-4 font-medium">{loadingMessage}</p>
                        </div>
                    ) : error ? (
                         <Alert message={error} />
                    ) : generatedNotes ? (
                        <div 
                           ref={noteContainerRef} 
                           className={`transition-all duration-500 ${showResult ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
                           style={{ fontSize: `${1 + focusFontSize * 0.125}rem` }}
                        >
                           <NoteRenderer note={generatedNotes} theme={noteTheme} />
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center text-slate-500">
                            <NotesPlaceholderIcon />
                            <p className="mt-4 font-medium">Your AI-generated notes will appear here.</p>
                            <p className="text-sm">Get started by providing some content.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};