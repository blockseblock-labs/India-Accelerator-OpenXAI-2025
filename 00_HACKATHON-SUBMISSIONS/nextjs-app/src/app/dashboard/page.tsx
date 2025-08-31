import { PixelatedCanvas } from "@/components/ui/pixelated-canvas";
import { listCreationsByUser } from "@/db/queries";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function Page() {
    const user = await currentUser()

    if (user) {

        const creations = await listCreationsByUser(user.id)

        return (
            <div>
                {creations.map((creation) => (
                    <div key={creation.id}>
                        <PixelatedCanvas
                            src={creation.imageUrl ?? ""}
                            width={400}
                            height={500}
                            cellSize={3}
                            dotScale={0.9}
                            shape="square"
                            backgroundColor="#000000"
                            dropoutStrength={0.4}
                            interactive
                            distortionStrength={3}
                            distortionRadius={80}
                            distortionMode="swirl"
                            followSpeed={0.2}
                            jitterStrength={4}
                            jitterSpeed={4}
                            sampleAverage
                            tintColor="#FFFFFF"
                            tintStrength={0.2}
                            className="rounded-xl border border-neutral-800 shadow-lg"
                        />
                    </div>
                ))}
            </div>
        )
    } else {
        redirect("/")
    }
}