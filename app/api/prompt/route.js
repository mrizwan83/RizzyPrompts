import { connectToDB } from "@utils/database";
import { json, PUBLIC_USER } from "@utils/prompts";
import Prompt from "@models/prompt";

export const dynamic = "force-dynamic";

export const GET = async () => {
    try {
        await connectToDB();
        const prompts = await Prompt.find({}).populate("creator", PUBLIC_USER).lean();

        const visible = prompts
            .filter((prompt) => prompt.creator) // skip prompts whose author was deleted
            .map((prompt) => ({ ...prompt, voteCount: prompt.upvotes - prompt.downvotes }))
            .sort((a, b) => b.voteCount - a.voteCount);

        return json(visible);
    } catch (error) {
        console.error(error);
        return json({ error: "Failed to fetch all prompts" }, 500);
    }
};
