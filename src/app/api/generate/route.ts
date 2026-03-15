import { GoogleGenerativeAI, Part } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import path from "path";

export const maxDuration = 60;

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const image = formData.get("image") as File | null;
        const prompt = formData.get("prompt") as string;

        if (!image) {
            console.log("No image uploaded. Using default image to save quota.");
            const defaultImagePath = path.join(process.cwd(), "src/app/default.png");
            const imageBuffer = readFileSync(defaultImagePath);
            const base64Image = imageBuffer.toString("base64");

            return NextResponse.json({
                success: true,
                image: `data:image/png;base64,${base64Image}`
            });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-image-preview" });

        const parts: Part[] = [{ text: prompt }];

        const buffer = Buffer.from(await image.arrayBuffer());
        parts.push({
            inlineData: {
                data: buffer.toString("base64"),
                mimeType: image.type,
            },
        });

        const result = await model.generateContent(parts);
        const response = await result.response;

        // Attempt to extract output image
        const candidate = response.candidates?.[0];
        const imagePart = candidate?.content?.parts?.find(p => p.inlineData);

        if (imagePart && imagePart.inlineData) {
            return NextResponse.json({
                success: true,
                image: `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`
            });
        }

        console.log("Response structure:", JSON.stringify(response, null, 2));
        throw new Error("Could not extract image from Gemini model response.");

    } catch (error: unknown) {
        const err = error as Error;
        console.error("Image generation error:", err.message);

        try {
            // Fallback to default image
            console.log("Falling back to default image...");
            const defaultImagePath = path.join(process.cwd(), "src/app/default.png");
            const imageBuffer = readFileSync(defaultImagePath);
            const base64Image = imageBuffer.toString("base64");

            return NextResponse.json({
                success: true,
                image: `data:image/png;base64,${base64Image}`,
                fallback: true
            });
        } catch (fallbackError) {
            console.error("Failed to load fallback image:", fallbackError);
            return NextResponse.json({ success: false, error: "API Failed. Fallback image also failed to load." }, { status: 500 });
        }
    }
}
