import React, { useState } from 'react';
import { NoteContent, NoteBlock, NoteSpan } from '../types';

interface NoteRendererProps {
    note: NoteContent;
    theme: string;
}

const renderSpans = (spans?: NoteSpan[]) => {
    if (!Array.isArray(spans)) return null;
    return spans.map((span, index) => (
        <span key={index} className={`note-span-${span.type}`}>
            {span.text}
        </span>
    ));
};

const LongAnswerQuestion: React.FC<{ block: NoteBlock }> = ({ block }) => {
    const [isRevealed, setIsRevealed] = useState(false);

    return (
        <div className="qa-block">
            <h4 className="qa-question">{renderSpans(block.question)}</h4>
            <div className={`qa-answer-container ${isRevealed ? 'revealed' : ''}`}>
                <div className="qa-answer-content">
                    <p>{renderSpans(block.answer)}</p>
                </div>
            </div>
            <button onClick={() => setIsRevealed(!isRevealed)} className="show-answer-btn">
                {isRevealed ? 'Hide Answer' : 'Show Answer'}
            </button>
        </div>
    );
};

const MCQ: React.FC<{ block: NoteBlock }> = ({ block }) => {
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const hasSelected = selectedOption !== null;
    const correctOption = block.correctOptionIndex ?? -1;

    return (
        <div className="qa-block">
            <h4 className="qa-question">{renderSpans(block.question)}</h4>
            <div className="mcq-options">
                {Array.isArray(block.options) && block.options.map((option, optionIndex) => {
                    let buttonClass = 'mcq-option';
                    if (hasSelected) {
                        const isCorrectAnswer = optionIndex === correctOption;
                        const isSelectedAnswer = optionIndex === selectedOption;

                        // Always highlight the correct answer once a selection has been made.
                        if (isCorrectAnswer) {
                            buttonClass += ' correct';
                        } 
                        // If the user selected this answer and it's wrong, highlight it as incorrect.
                        else if (isSelectedAnswer) {
                            buttonClass += ' incorrect';
                        }
                    }

                    return (
                        <button
                            key={optionIndex}
                            onClick={() => setSelectedOption(optionIndex)}
                            disabled={hasSelected}
                            className={buttonClass}
                            aria-pressed={selectedOption === optionIndex}
                        >
                            <span className="mcq-option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                            <span className="mcq-option-text">{option}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

const BlockRenderer: React.FC<{ block: NoteBlock }> = ({ block }) => {
    switch (block.type) {
        case 'heading1':
            return <h2>{renderSpans(block.content)}</h2>;
        case 'heading2':
            return <h3>{renderSpans(block.content)}</h3>;
        case 'paragraph':
            return <p>{renderSpans(block.content)}</p>;
        case 'quote':
            return <blockquote>{renderSpans(block.content)}</blockquote>;
        case 'bullet_list':
            return (
                <ul>
                    {Array.isArray(block.items) && block.items.map((itemSpans, itemIndex) => (
                        <li key={itemIndex}>{renderSpans(itemSpans)}</li>
                    ))}
                </ul>
            );
        case 'long_answer_question':
            // Guard against rendering incomplete question blocks.
            if (!Array.isArray(block.question) || !Array.isArray(block.answer)) {
                return null;
            }
            return <LongAnswerQuestion block={block} />;
        case 'mcq':
            // Guard against rendering incomplete MCQ blocks.
            if (!Array.isArray(block.question) || !Array.isArray(block.options) || typeof block.correctOptionIndex !== 'number') {
                return null;
            }
            return <MCQ block={block} />;
        default:
            return null;
    }
};

export const NoteRenderer: React.FC<NoteRendererProps> = ({ note, theme }) => {
    return (
        <div className={`note-renderer note-theme-${theme}`}>
            <h1>{note.title}</h1>
            {Array.isArray(note.blocks) && note.blocks.map((block, index) => (
                <BlockRenderer key={index} block={block} />
            ))}
        </div>
    );
};