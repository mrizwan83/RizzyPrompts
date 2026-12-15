import mongoose from "mongoose";
import Prompt from "@models/prompt";
import "@models/user"; // registers User so populate works
import { connectToDB } from "@utils/database";
import { getUserId } from "@utils/auth";

// the only user fields that may leave the server (never email)
export const PUBLIC_USER = "username image";

export const json = (data, status = 200) => Response.json(data, { status });

export const isValidId = (id) => mongoose.isValidObjectId(id);

// returns trimmed text fields, or null if either one is missing or too long
export const readPromptBody = async (req) => {
    const body = await req.json().catch(() => null);
    if (typeof body?.prompt !== "string" || typeof body?.tag !== "string") return null;
    const prompt = body.prompt.trim();
    const tag = body.tag.trim().replace(/^#+/, "");
    if (!prompt || !tag || prompt.length > 5000 || tag.length > 50) return null;
    return { prompt, tag };
};

// each person gets one vote per prompt; the check and the vote happen in one database step
export const castVote = async (promptId, type) => {
    try {
        const userId = await getUserId();
        if (!userId) return json({ error: "Please sign in to vote" }, 401);
        if (!isValidId(promptId)) return json({ error: "Prompt not found" }, 404);

        await connectToDB();
        const updated = await Prompt.findOneAndUpdate(
            { _id: promptId, votedBy: { $ne: userId } },
            {
                $inc: { [type === "upvote" ? "upvotes" : "downvotes"]: 1 },
                $push: { votedBy: userId, voteTypes: type },
            },
            { returnDocument: "after" }
        );
        if (updated) return json(updated);

        const exists = await Prompt.exists({ _id: promptId });
        return exists
            ? json({ error: "You already voted on this prompt" }, 409)
            : json({ error: "Prompt not found" }, 404);
    } catch (error) {
        console.error(error);
        return json({ error: "Failed to save the vote" }, 500);
    }
};
