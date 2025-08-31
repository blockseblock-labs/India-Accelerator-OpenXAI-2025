"use client";

import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader } from "lucide-react";
import Image from "next/image";
import { UserButton } from "@clerk/nextjs";
import { PixelatedCanvas } from "@/components/ui/pixelated-canvas";



export default function PromptPage() {
    const [prompt, setPrompt] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setImageFile(e.target.files[0]);
            setResultImage(null);
            setError(null);
        }
    };

    const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setPrompt(e.target.value);
        setError(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setResultImage(null);

        if (!prompt.trim()) {
            setError("Please enter a prompt.");
            return;
        }
        if (!imageFile) {
            setError("Please upload an image.");
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            formData.append("prompt", prompt);
            formData.append("image", imageFile);

            const res = await fetch("/api/hugging-face", {
                method: "POST",
                body: formData,
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err?.error || "Failed to generate image.");
            }

            const json = await res.json()
            const imgUrl = json.image ?? "";
            setResultImage(imgUrl);
        } catch (err: any) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-10 p-6 border rounded-lg shadow bg-background">
            <UserButton />
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <Label htmlFor="prompt">Prompt</Label>
                    <Textarea
                        id="prompt"
                        value={prompt}
                        onChange={handlePromptChange}
                        placeholder="Describe how you want to edit the image..."
                        disabled={loading}
                        required
                        className="mt-1"
                    />
                </div>
                <div>
                    <Label htmlFor="imageFile">Upload Image</Label>
                    <Input
                        id="imageFile"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={loading}
                        ref={fileInputRef}
                        required
                        className="mt-1"
                    />
                </div>
                <Button type="submit" disabled={loading} className="w-full">
                    {loading ? (
                        <>
                            <Loader className="mr-2 h-4 w-4" /> Generating...
                        </>
                    ) : (
                        "Generate"
                    )}
                </Button>
                {error && (
                    <div className="text-red-500 text-sm mt-2">{error}</div>
                )}
            </form>
            {resultImage && (
                <div className="mt-6 flex flex-col items-center">
                    <Label>Edited Image</Label>
                    <div className="relative w-64 h-64 mt-2 border rounded overflow-hidden">
                        <Image
                            src={resultImage}
                            alt="Edited result"
                            fill
                            style={{ objectFit: "contain" }}
                            priority
                        />
                    </div>
                </div>
            )}
        </div>
    );
}