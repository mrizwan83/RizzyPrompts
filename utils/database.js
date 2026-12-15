import mongoose from "mongoose";

export const connectToDB = async () => {
    // 1 = connected; serverless functions reuse the connection between calls
    if (mongoose.connection.readyState === 1) return;

    mongoose.set("strictQuery", true);
    // fail after 8 seconds so the page can show an error instead of hanging
    await mongoose.connect(process.env.MONGODB_URI, {
        dbName: "share_prompt",
        serverSelectionTimeoutMS: 8000,
    });
};
