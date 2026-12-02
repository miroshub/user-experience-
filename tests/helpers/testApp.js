const { startTestDb } = require("./testDb");
const { buildContainer } = require("../../container");
const createApp = require("../../app");

// a full app on a throwaway database with fast bcrypt and a fake secret
async function startTestApp() {
    process.env.JWT_SECRET = "test-secret-not-for-real-use";
    process.env.BCRYPT_ROUNDS = "4";
    const mongoServer = await startTestDb();
    const container = buildContainer();
    await container.database.connect();
    const app = createApp(container);

    async function stop() {
        await container.database.disconnect();
        await mongoServer.stop();
    }
    return { app, container, stop };
}

module.exports = { startTestApp };
