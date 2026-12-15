import { castVote } from "@utils/prompts";

export const PATCH = async (req, { params }) => castVote((await params).id, "downvote");
