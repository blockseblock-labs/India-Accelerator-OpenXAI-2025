import {
    GoogleGenAI,
} from '@google/genai';
import mime from 'mime';
import { writeFile } from 'fs';
import { NextRequest, NextResponse } from 'next/server';

function saveBinaryFile(fileName: string, content: Buffer) {
    writeFile(fileName, content, 'utf8', (err) => {
        if (err) {
            console.error(`Error writing file ${fileName}:`, err);
            return;
        }
        console.log(`File ${fileName} saved to file system.`);
    });
}

export async function POST(req: NextRequest) {

    if (!process.env.GEMINI_API_KEY) {
        throw new Error("gemini api key was not found")
    }

    const formData = await req.formData()
    
    const prompt = await formData.get("prompt");
    if (!prompt) {
        return new NextResponse("Prompt not provided", { status: 400 });
    }

    const image = await formData.get("image");
    if (!image || !(image instanceof File)) {
        return new NextResponse("Image data not provided", { status: 400 });
    }

    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
    });
    const model = 'gemini-2.5-flash-image-preview';
    const contents = [
        {
            role: 'user',
            parts: [
                {
                    inlineData: {
                        data: image, 
                        mimeType: `image/png`,
                    },
                },
                {
                    text: prompt,
                },
            ],
        },
    ];
    const config = {
        responseModalities: [
            'IMAGE',
            'TEXT',
        ],
    };

    const response = await ai.models.generateContentStream({
        model,
        config,
        contents,
    });
    let fileIndex = 0;
    for await (const chunk of response) {
        if (!chunk.candidates || !chunk.candidates[0].content || !chunk.candidates[0].content.parts) {
            continue;
        }
        if (chunk.candidates?.[0]?.content?.parts?.[0]?.inlineData) {
            const fileName = `ENTER_FILE_NAME_${fileIndex++}`;
            const inlineData = chunk.candidates[0].content.parts[0].inlineData;
            const fileExtension = mime.getExtension(inlineData.mimeType || '');
            const buffer = Buffer.from(inlineData.data || '', 'base64');
            saveBinaryFile(`${fileName}.${fileExtension}`, buffer);
        }
        else {
            console.log(chunk.text);
        }
    }

}
