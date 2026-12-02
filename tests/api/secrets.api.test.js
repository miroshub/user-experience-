const fs = require("fs");
const path = require("path");
const request = require("supertest");
const { startTestApp } = require("../helpers/testApp");
const { UserModel } = require("../../models/UserModel");

// the ai key stays on the server and passwords are hashed

function filesUnder(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? filesUnder(full) : [full];
    });
}

describe("NFR-04 secrets", () => {
    it("the React code never reads an API key or a server .env value", () => {
        const clientSource = filesUnder(path.join(__dirname, "../../client/src")).filter(f => /\.(js|jsx)$/.test(f));
        expect(clientSource.length).toBeGreaterThan(20);
        const leaks = clientSource.filter(file => {
            const text = fs.readFileSync(file, "utf8");
            return /API_KEY|JWT_SECRET|MONGODB_URI|import\.meta\.env\.(?!DEV|PROD|MODE)/.test(text);
        });
        expect(leaks).toEqual([]);
    });

    it("Vite only exposes VITE_ variables, and none hold a key", () => {
        const config = fs.readFileSync(path.join(__dirname, "../../client/vite.config.js"), "utf8");
        expect(config).not.toMatch(/envPrefix/); // the default vite prefix is kept
        const example = fs.readFileSync(path.join(__dirname, "../../.env.example"), "utf8");
        expect(example).not.toMatch(/^VITE_/m);
    });

    describe("with a database", () => {
        let app;
        let stop;

        beforeAll(async () => {
            ({ app, stop } = await startTestApp());
        });

        afterAll(async () => {
            await stop();
        });

        it("stores a bcrypt hash, never the password, and never sends the hash back", async () => {
            const res = await request(app).post("/api/auth/signup")
                .send({ role: "seeker", fullName: "Salma", email: "s@x.co", password: "my-secret-pass" });
            expect(JSON.stringify(res.body)).not.toMatch(/my-secret-pass|passwordHash|\$2[aby]\$/);

            const stored = await UserModel.findOne({ email: "s@x.co" }).lean();
            expect(stored.passwordHash).toMatch(/^\$2[aby]\$\d{2}\$/);
            expect(JSON.stringify(stored)).not.toMatch(/my-secret-pass/);
        });
    });
});
