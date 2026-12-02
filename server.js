const { buildContainer } = require("./container");
const createApp = require("./app");

// node reads the env file by itself so no dotenv is needed
try {
    process.loadEnvFile();
} catch {
    console.error("No .env file found. Copy .env.example to .env and fill it in.");
    process.exit(1);
}

// 3000 is the port the client proxy and the readme expect
const port = process.env.PORT || 3000;

async function start() {
    const container = buildContainer();
    await container.database.connect();

    const app = createApp(container);
    // express and socket io share one port
    const httpServer = app.listen(port, () => console.log(`server is live on http://localhost:${port}`));
    container.socketServer.start(httpServer);
    container.scheduler.start();
}

start().catch(err => {
    // only the message because the full error could show connection details
    console.error("Server could not start:", err.message);
    process.exit(1);
});
