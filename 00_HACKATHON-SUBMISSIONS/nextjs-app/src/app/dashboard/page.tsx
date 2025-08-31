'use client';

import { CometCard } from "@/components/ui/comet-card";
import { PixelatedCanvas } from "@/components/ui/pixelated-canvas";
import { useUser } from "@clerk/nextjs";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Creation {
    id: string,
    imageUrl: string
}

export default function Page() {
    const user = true
    // const { user } = useUser()
    // const router = useRouter()

    const [creations, setCreations] = useState<Creation[]>([])

    // if(!user) {
    //     router.push("/")
    // }

    if (user) {
        useEffect(() => {
            const run = async () => {
                const response = await fetch('/api/creation');
                if (!response.ok) {
                    console.log("failed to query creations");
                    setCreations([])
                    return
                }
                const data = await response.json();
                setCreations(data);
            }
            run(); 
            
        }, [])

        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {creations.map((creation) => (
                    <CometCard key={`${Math.random()}${creation.id}`}>
                        <button
                            type="button"
                            className="my-10 flex w-80 cursor-pointer flex-col items-stretch rounded-[16px] border-0 bg-[#1F2121] p-2 saturate-0 md:my-20 md:p-4"
                            aria-label="View invite F7RA"
                            style={{
                                transformStyle: "preserve-3d",
                                transform: "none",
                                opacity: 1,
                            }}
                        >
                            <div className="mx-2 flex-1">
                                <div className="relative mt-2 aspect-[3/4] w-full">
                                    <img
                                        loading="lazy"
                                        className="absolute inset-0 h-full w-full rounded-[16px] bg-[#000000] object-cover contrast-75"
                                        alt="Invite background"
                                        src={creation.imageUrl ?? ""}
                                        style={{
                                            boxShadow: "rgba(0, 0, 0, 0.05) 0px 5px 6px 0px",
                                            opacity: 1,
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="mt-2 flex flex-shrink-0 items-center justify-between p-4 font-mono text-white">
                                <div className="text-xs">Download</div>
                                <div className="text-xs text-gray-300 opacity-50">#F7RA</div>
                            </div>
                        </button>
                    </CometCard>
                ))}
            </div>
        )
    }
}