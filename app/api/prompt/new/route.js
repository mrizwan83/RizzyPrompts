import { connectToDB } from "@utils/database";
import { getUserId } from "@utils/auth";
import { json, readPromptBody } from "@utils/prompts";
import Prompt from "@models/prompt";

export const POST = async (req) => {
    try {
        const userId = await getUserId();
        if (!userId) return json({ error: "Please sign in to post" }, 401);

        const body = await readPromptBody(req);
        if (!body) return json({ error: "A prompt and a tag are required" }, 400);

        await connectToDB();
        const newPrompt = await Prompt.create({ creator: userId, ...body });
        return json(newPrompt, 201);
    } catch (error) {
        console.error(error);
        return json({ error: "Failed to create a new prompt" }, 500);
    }
};
