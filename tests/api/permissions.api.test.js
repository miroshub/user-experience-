const request = require("supertest");
const { startTestApp } = require("../helpers/testApp");
const UserFactory = require("../../domain/UserFactory");

// every route needs a token and admin routes need an admin and the routes come from the app so new ones are checked too

// the only routes anyone can call without logging in
const PUBLIC = [
    "GET /api/health",
    "POST /api/auth/signup",
    "POST /api/auth/login",
    "GET /api/files/:id" // public logos and job images only
];

function listRoutes(app) {
    const routes = [];
    for (const layer of app.router.stack) {
        const inner = layer.handle && layer.handle.stack;
        if (!inner) continue;
        for (const item of inner) {
            if (!item.route) continue;
            for (const method of Object.keys(item.route.methods)) {
                routes.push(`${method.toUpperCase()} ${item.route.path}`);
            }
        }
    }
    return routes;
}

// the id becomes a real looking id so the request reaches the auth check
function urlFor(path) {
    return path.replace(/:[a-zA-Z]+/g, "6560000000000000000000aa");
}

function send(app, route, token) {
    const [method, path] = route.split(" ");
    const req = request(app)[method.toLowerCase()](urlFor(path));
    return token ? req.set("Authorization", `Bearer ${token}`) : req;
}

describe("NFR-03 permissions on every route", () => {
    let app;
    let container;
    let stop;
    let routes;
    const tokens = {};

    async function signUp(name, body) {
        const res = await request(app).post("/api/auth/signup").send({ password: "longenough", ...body });
        tokens[name] = res.body.data.token;
    }

    beforeAll(async () => {
        ({ app, container, stop } = await startTestApp());
        routes = listRoutes(app);
        await signUp("seeker", { role: "seeker", fullName: "Salma", email: "s@x.co" });
        await signUp("company", { role: "company", fullName: "HR", email: "hr@x.co", companyName: "Nile" });
        const admin = UserFactory.createUser("admin", { fullName: "Mona", email: "m@w.test", adminRole: "moderator" });
        await container.userRepository.create(admin, await container.passwordHasher.hash("longenough"));
        const login = await request(app).post("/api/auth/login").send({ login: "m@w.test", password: "longenough" });
        tokens.admin = login.body.data.token;
    });

    afterAll(async () => {
        await stop();
    });

    it("finds the app's routes (so the checks below are not empty)", () => {
        expect(routes.length).toBeGreaterThan(50);
        for (const route of PUBLIC) expect(routes).toContain(route);
    });

    it("every private route answers 401 without a token", async () => {
        const open = [];
        for (const route of routes.filter(r => !PUBLIC.includes(r))) {
            const res = await send(app, route);
            if (res.status !== 401) open.push(`${route} → ${res.status}`);
        }
        expect(open).toEqual([]);
    });

    it("every private route answers 401 to a forged token", async () => {
        const forged = require("jsonwebtoken").sign({ sub: "6560000000000000000000aa", role: "admin" }, "not-the-real-secret");
        const open = [];
        for (const route of routes.filter(r => !PUBLIC.includes(r))) {
            const res = await send(app, route, forged);
            if (res.status !== 401) open.push(`${route} → ${res.status}`);
        }
        expect(open).toEqual([]);
    });

    it("admin routes refuse seekers and companies with 403", async () => {
        const adminRoutes = routes.filter(r => r.includes("/api/admin/"));
        expect(adminRoutes.length).toBeGreaterThan(10);
        const leaks = [];
        for (const route of adminRoutes) {
            for (const who of ["seeker", "company"]) {
                const res = await send(app, route, tokens[who]);
                if (res.status !== 403) leaks.push(`${who}: ${route} → ${res.status}`);
            }
        }
        expect(leaks).toEqual([]);
    });

    it("member-only areas refuse admins with 403 (an admin cannot swipe, chat or review)", async () => {
        const memberRoutes = routes.filter(r => /\/api\/(swipes|feed|matches|interviews|cv|ai|trust|reviews|me)\b/.test(r));
        expect(memberRoutes.length).toBeGreaterThan(20);
        const leaks = [];
        for (const route of memberRoutes) {
            const res = await send(app, route, tokens.admin);
            if (res.status !== 403) leaks.push(`${route} → ${res.status}`);
        }
        expect(leaks).toEqual([]);
    });

    it("seeker-only routes refuse companies, and company-only routes refuse seekers", async () => {
        const seekerOnly = ["GET /api/feed/jobs", "POST /api/swipes/undo", "GET /api/cv", "POST /api/ai/chat", "POST /api/interviews/:id/accept"];
        const companyOnly = ["GET /api/feed/candidates", "POST /api/jobs", "POST /api/matches/:id/tests", "POST /api/matches/:id/status"];
        for (const route of seekerOnly) expect((await send(app, route, tokens.company)).status).toBe(403);
        for (const route of companyOnly) expect((await send(app, route, tokens.seeker)).status).toBe(403);
    });
});
