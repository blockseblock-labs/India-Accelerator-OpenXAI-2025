import { listCreationsByUser } from "@/db/queries";
import { currentUser } from "@clerk/nextjs/server";

export async function GET() {
    const user = await currentUser(); 
    if(!user) {
        return new Response("Unauthorized", { status: 401 });
    }
    try {
        const creations = await listCreationsByUser(user.id);
        return new Response(JSON.stringify(creations), { status: 200 });
    } catch (e) {
        console.log(e);
        return new Response("Internal Server Error", { status: 500 });
    }
}
