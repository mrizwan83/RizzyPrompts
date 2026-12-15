// Runs the built site on a throwaway database with a few made-up people and prompts in it.
const { spawn } = require("node:child_process");
const path = require("node:path");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server-core");
const { PORT, SECRET, people, prompts } = require("./people");

(async () => {
  const database = await MongoMemoryServer.create();
  await mongoose.connect(database.getUri(), { dbName: "share_prompt" });
  const { insertedIds } = await mongoose.connection.collection("users").insertMany(Object.values(people).map((person) => ({ ...person })));
  const ids = Object.fromEntries(Object.keys(people).map((name, i) => [name, insertedIds[i]]));
  await mongoose.connection.collection("prompts").insertMany(prompts.map(({ by, ...prompt }) => (
    { ...prompt, creator: ids[by], upvotes: 0, downvotes: 0, votedBy: [], voteTypes: [] }
  )));
  await mongoose.disconnect();

  const site = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-p", PORT], {
    cwd: path.join(__dirname, ".."),
    env: {
      ...process.env, MONGODB_URI: database.getUri(), NEXTAUTH_URL: `http://localhost:${PORT}`, NEXTAUTH_SECRET: SECRET,
      GOOGLE_ID: "test", GOOGLE_CLIENT_SECRET: "test", GITHUB_ID: "test", GITHUB_SECRET: "test",
    },
    stdio: "inherit",
  });
  const stop = async () => { site.kill(); await database.stop(); process.exit(); };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
})();
