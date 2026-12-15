import { connectToDB } from "@utils/database";
import { json, isValidId, PUBLIC_USER } from "@utils/prompts";
import Prompt from "@models/prompt";

export const GET = async (req, { params }) => {
    const { id } = await params;
    try {
        if (!isValidId(id)) return json({ error: "User not found" }, 404);
        await connectToDB();
        const prompts = await Prompt.find({ creator: id }).populate("creator", PUBLIC_USER);
        return json(prompts);
    } catch (error) {
        console.error(error);
        return json({ error: "Failed to fetch the user's prompts" }, 500);
    }
};
