const { MongoMemoryServer } = require("mongodb-memory-server");

// every test file gets its own throwaway database and never the real data
async function startTestDb() {
    const server = await MongoMemoryServer.create();
    process.env.MONGODB_URI = server.getUri("wuzzufny-test");
    return server;
}

module.exports = { startTestDb };
