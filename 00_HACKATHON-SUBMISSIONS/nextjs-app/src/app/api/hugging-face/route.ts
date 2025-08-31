import { currentUser } from "@clerk/nextjs/server";
import { InferenceClient } from "@huggingface/inference";
import { NextRequest, NextResponse } from "next/server";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { initializeApp, getApps } from "firebase/app";
import { addCreation } from "@/db/queries";

export async function POST(req: NextRequest) {
    const user = await currentUser()
    if(!user) {
        return NextResponse.json({"error": "not authenticated"}, { status: 401 })
    }
    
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

        const firebaseConfig = {
            apiKey: process.env.FIREBASE_API_KEY,
            authDomain: process.env.FIREBASE_AUTH_DOMAIN,
            projectId: process.env.FIREBASE_PROJECT_ID,
            storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
            messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
            appId: process.env.FIREBASE_APP_ID,
        };

        const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

        const storage = getStorage(app);
        const fileName = `images/${user.id}-${Date.now()}.png`;
        const storageRef = ref(storage, fileName);

        await uploadBytes(storageRef, blob, { contentType: "image/png" });
        const downloadURL = await getDownloadURL(storageRef);     

        await addCreation({
            userId: user.id,
            imageUrl: downloadURL,
        });

        return NextResponse.json({ image: downloadURL })

    } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        console.log(message);
        
        return NextResponse.json({ error: message }, { status: 400 });
    }
}