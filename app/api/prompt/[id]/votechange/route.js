import { connectToDB } from "@utils/database";
import { getUserId } from "@utils/auth";
import { json, isValidId } from "@utils/prompts";
import Prompt from "@models/prompt";

// removes the logged in user's vote so they can vote again
export const PATCH = async (req, { params }) => {
    const { id } = await params;
    try {
        const userId = await getUserId();
        if (!userId) return json({ error: "Please sign in to vote" }, 401);
        if (!isValidId(id)) return json({ error: "Prompt not found" }, 404);

        await connectToDB();
        const prompt = await Prompt.findById(id);
        if (!prompt) return json({ error: "Prompt not found" }, 404);

        const userIndex = prompt.votedBy.findIndex((id) => id.toString() === userId);
        if (userIndex === -1) return json({ error: "You have not voted on this prompt" }, 400);

        const voteType = prompt.voteTypes[userIndex];
        prompt.votedBy.splice(userIndex, 1);
        prompt.voteTypes.splice(userIndex, 1);
        if (voteType === "upvote") prompt.upvotes--;
        else prompt.downvotes--;
        await prompt.save();

        return json({ prompt, voteType });
    } catch (error) {
        console.error(error);
        return json({ error: "Failed to change the vote" }, 500);
    }
};
