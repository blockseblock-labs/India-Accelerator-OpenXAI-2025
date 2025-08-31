import { GoogleGenAI, Type } from "@google/genai";
import { NoteStyle, NoteContent } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const spanSchema = {
  type: Type.OBJECT,
  properties: {
    type: { type: Type.STRING, enum: ['text', 'keyword', 'highlight', 'bold'], description: "Type of the text span. Use 'keyword' for important terms, 'highlight' for crucial sentences, and 'bold' for emphasis." },
    text: { type: Type.STRING, description: "The actual text content of the span." },
  },
  required: ['type', 'text'],
};

const blockSchema = {
  type: Type.OBJECT,
  properties: {
    type: { type: Type.STRING, enum: ['heading1', 'heading2', 'paragraph', 'bullet_list', 'quote', 'long_answer_question', 'mcq'], description: "The type of content block." },
    content: {
      type: Type.ARRAY,
      items: spanSchema,
      description: "An array of text spans. Used for 'heading1', 'heading2', 'paragraph' and 'quote' types.",
    },
    items: {
      type: Type.ARRAY,
      items: { type: Type.ARRAY, items: spanSchema },
      description: "An array of list items, where each item is an array of text spans. Used for 'bullet_list' type.",
    },
    question: {
      type: Type.ARRAY,
      items: spanSchema,
      description: "The question text, as an array of spans. Used for 'long_answer_question' and 'mcq' types."
    },
    answer: {
      type: Type.ARRAY,
      items: spanSchema,
      description: "The answer text, as an array of spans. Used for 'long_answer_question' type."
    },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "An array of 4 string options for a multiple-choice question. Used for 'mcq' type."
    },
    correctOptionIndex: {
      type: Type.INTEGER,
      description: "The 0-based index of the correct option in the 'options' array. Used for 'mcq' type."
    }
  },
  required: ['type'],
};

const noteSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A concise, descriptive title for the notes." },
    blocks: {
      type: Type.ARRAY,
      items: blockSchema,
      description: "An array of content blocks that form the body of the notes.",
    },
  },
  required: ['title', 'blocks'],
};


const getPromptForStyle = (style: NoteStyle, text: string): string => {
  const jsonInstruction = `Analyze the following text and create structured notes. The output must be a single, valid JSON object that conforms to the provided schema. Identify a main 'title' for the notes. Structure the content into 'blocks' like headings, paragraphs, lists, and quotes. Use the 'quote' block for direct quotations or pull-quotes that should stand out. Within each block, break the text into 'spans'. Use the span type 'keyword' for important terms, 'highlight' for crucial phrases or sentences that deserve special attention, and 'bold' for strong emphasis. All other text should be 'text'.`;

  switch (style) {
    case NoteStyle.SUMMARY:
      return `${jsonInstruction} Your primary goal is to provide a concise, well-structured summary. Capture the main ideas and arguments clearly.\n\n---\n\n${text}`;
    case NoteStyle.BULLET_POINTS:
      return `${jsonInstruction} Your primary goal is to extract key information and present it as a detailed 'bullet_list'. Use nested lists if necessary by creating multiple 'bullet_list' blocks.\n\n---\n\n${text}`;
    case NoteStyle.KEY_TAKEAWAYS:
      return `${jsonInstruction} Your primary goal is to identify and extract the most critical key takeaways from the text. Generate between 3 to 5 main takeaways. For each takeaway, structure it as follows:
1.  A 'heading2' block containing the core takeaway, stated clearly and concisely. Use a 'bold' span for the main concept within this heading.
2.  One or more 'paragraph' blocks immediately following the heading, providing a detailed and comprehensive explanation of the takeaway. Elaborate on its significance, implications, and supporting details from the source text. Use 'highlight' spans for particularly important statistics, facts, or phrases within this explanation.
The final output should be focused exclusively on these structured takeaways.\n\n---\n\n${text}`;
    case NoteStyle.QA_FORMAT:
      return `${jsonInstruction} Your primary goal is to convert the essential information into an interactive question-and-answer format. Generate a balanced mix of both 'long_answer_question' and 'mcq' blocks. Ensure you create a variety of questions covering all topics in the source text. When writing the 'question' text itself, use 'highlight' spans to emphasize the key concepts or terms being asked about.

For each type of question, use the following block structures:

1.  **Long-Answer Question:**
    *   Set the block 'type' to 'long_answer_question'.
    *   Provide a 'question' array of spans.
    *   Provide an 'answer' array of spans with a detailed answer.

2.  **Multiple-Choice Question (MCQ):**
    *   Set the block 'type' to 'mcq'.
    *   Provide a 'question' array of spans.
    *   Provide an 'options' array containing exactly 4 string choices. Make the incorrect options plausible but clearly wrong.
    *   Provide a 'correctOptionIndex' which is the 0-based index of the correct answer in the 'options' array.

Structure the entire output as a series of these question blocks.\n\n---\n\n${text}`;
    case NoteStyle.EXPLANATORY:
      return `${jsonInstruction} Your primary goal is to provide a comprehensive, scholarly explanation of the topic, suitable for learning.
- Break down complex concepts into smaller, digestible 'paragraph' blocks.
- Use 'heading2' blocks for main ideas or sections.
- Use 'bullet_list' blocks to list out key facts, components, or steps.
- Use 'keyword' spans to identify and define important terminology.
- Use 'highlight' spans for crucial definitions, data points, or statements that are critical for comprehension.
- Structure the notes logically to create a clear, educational flow. The tone should be authoritative and informative.\n\n---\n\n${text}`;
    default:
      return `${jsonInstruction} Your primary goal is to create detailed and structured notes from the text.\n\n---\n\n${text}`;
  }
};

export const generateNotesFromText = async (
  text: string,
  style: NoteStyle
): Promise<NoteContent> => {
  if (!text.trim()) {
    throw new Error("Input text cannot be empty.");
  }

  try {
    const prompt = getPromptForStyle(style, text);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.5,
        topP: 0.95,
        responseMimeType: "application/json",
        responseSchema: noteSchema,
      }
    });
    
    const jsonString = response.text;
    if (!jsonString) {
      throw new Error("Received an empty response from the AI.");
    }

    // It's good practice to wrap JSON parsing in a try-catch block
    // even if the model is expected to return valid JSON.
    try {
      const parsedJson = JSON.parse(jsonString);
      // Basic validation to ensure it looks like our NoteContent structure
      if (parsedJson.title && Array.isArray(parsedJson.blocks)) {
        return parsedJson as NoteContent;
      } else {
        throw new Error("The AI returned JSON in an unexpected format.");
      }
    } catch (e) {
      console.error("Failed to parse JSON response:", jsonString);
      throw new Error("Failed to parse the structured notes from the AI. Please try again.");
    }

  } catch (error) {
    console.error("Error generating notes:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate notes: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating notes.");
  }
};