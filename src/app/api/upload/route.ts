import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { imageBase64 } = await req.json();

        if (!imageBase64) {
            return NextResponse.json({ error: "No image provided" }, { status: 400 });
        }

        if (!process.env.BLOB_READ_WRITE_TOKEN) {
            return NextResponse.json({ error: "BLOB_READ_WRITE_TOKEN is not defined in environment." }, { status: 500 });
        }

        const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, "base64");

        const id = crypto.randomUUID();
        const filename = `eid-card-${id}.png`;

        const blob = await put(filename, buffer, {
            access: "public",
            contentType: "image/png",
        });

        return NextResponse.json({ success: true, url: blob.url, id });
    } catch (error: unknown) {
        const err = error as Error;
        console.error("Upload error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
