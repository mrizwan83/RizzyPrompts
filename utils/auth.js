import { getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GithubProvider from "next-auth/providers/github";
import User from "@models/user";
import { connectToDB } from "@utils/database";

export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
        GithubProvider({
            clientId: process.env.GITHUB_ID,
            clientSecret: process.env.GITHUB_SECRET,
        }),
    ],
    callbacks: {
        // add the database id to the session so the app knows who is logged in
        async session({ session }) {
            await connectToDB();
            const sessionUser = await User.findOne({ email: session.user.email });
            if (sessionUser) session.user.id = sessionUser._id.toString();
            return session;
        },
        // create the user the first time they sign in
        async signIn({ user, profile }) {
            try {
                // GitHub leaves profile.email and profile.name empty when they are private or not set
                const email = user.email;
                if (!email) return false;

                await connectToDB();
                const userExists = await User.findOne({ email });

                if (!userExists) {
                    const name = profile.name || profile.login || "user";
                    await User.create({
                        email,
                        username: name.replace(/\s+/g, "").toLowerCase(),
                        image: user.image,
                    });
                }
                return true;
            } catch (error) {
                console.error(error);
                return false;
            }
        },
    },
};

// id of the logged in user, or null. Always use this instead of an id sent by the browser.
export const getUserId = async () => {
    const session = await getServerSession(authOptions);
    return session?.user?.id ?? null;
};
