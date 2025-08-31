import { InferenceClient } from "@huggingface/inference";
import * as fs from "fs/promises"
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const formdata = await req.formData()

    const prompt = formdata.get("prompt") as string;
    if(!prompt) {
        return NextResponse.json({"error": "no prompt provided"}, { status: 400 })
    }

    const imageFile = formdata.get("image"); 
    if(!imageFile || !(imageFile instanceof File)) {
        return NextResponse.json({"error": "no image provided"}, { status: 400 })
    }
    
    try {
        const imageData = new Blob([await imageFile.arrayBuffer()]);
        const client = new InferenceClient(process.env.HF_TOKEN);

        const image = await client.imageToImage({
            provider: "auto",
            model: "Qwen/Qwen-Image-Edit",
            inputs: imageData,
            parameters: { prompt: prompt },
        });


        const blob = new Blob([image])

        await fs.writeFile("output.png", Buffer.from(await blob.arrayBuffer()));
    } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        console.log(message);
        
        return NextResponse.json({ error: message }, { status: 400 });
    }
    return NextResponse.json({"success": true})
}