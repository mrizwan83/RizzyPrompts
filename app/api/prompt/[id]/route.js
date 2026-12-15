import { connectToDB } from "@utils/database";
import { getUserId } from "@utils/auth";
import { json, isValidId, readPromptBody, PUBLIC_USER } from "@utils/prompts";
import Prompt from "@models/prompt";

// finds a prompt only if the logged in user wrote it
const findOwnPrompt = async (id) => {
    const userId = await getUserId();
    if (!userId) return { denied: json({ error: "Please sign in" }, 401) };
    if (!isValidId(id)) return { denied: json({ error: "Prompt not found" }, 404) };

    await connectToDB();
    const prompt = await Prompt.findById(id);
    if (!prompt) return { denied: json({ error: "Prompt not found" }, 404) };
    if (prompt.creator?.toString() !== userId) {
        return { denied: json({ error: "You can only change your own prompts" }, 403) };
    }
    return { prompt };
};

export const GET = async (req, { params }) => {
    const { id } = await params;
    try {
        if (!isValidId(id)) return json({ error: "Prompt not found" }, 404);
        await connectToDB();
        const prompt = await Prompt.findById(id).populate("creator", PUBLIC_USER);
        return prompt ? json(prompt) : json({ error: "Prompt not found" }, 404);
    } catch (error) {
        console.error(error);
        return json({ error: "Failed to fetch the prompt" }, 500);
    }
};

export const PATCH = async (req, { params }) => {
    const { id } = await params;
    try {
        const { prompt, denied } = await findOwnPrompt(id);
        if (denied) return denied;

        const body = await readPromptBody(req);
        if (!body) return json({ error: "A prompt and a tag are required" }, 400);

        prompt.set(body);
        await prompt.save();
        return json(prompt);
    } catch (error) {
        console.error(error);
        return json({ error: "Failed to update the prompt" }, 500);
    }
};

export const DELETE = async (req, { params }) => {
    const { id } = await params;
    try {
        const { prompt, denied } = await findOwnPrompt(id);
        if (denied) return denied;

        await prompt.deleteOne();
        return json({ message: "Prompt deleted" });
    } catch (error) {
        console.error(error);
        return json({ error: "Failed to delete the prompt" }, 500);
    }
};
