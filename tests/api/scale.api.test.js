const request = require("supertest");
const { startTestApp } = require("../helpers/testApp");
const { SeekerModel } = require("../../models/UserModel");

// works with 1000 users and the next cards come back fast
describe("NFR-09 with 1,000 seekers", () => {
    let app;
    let stop;
    let company;
    let jobId;

    beforeAll(async () => {
        ({ app, stop } = await startTestApp());
        const skills = [["React", "CSS"], ["Node", "MongoDB"], ["Python", "SQL"], ["Figma", "UX"]];
        await SeekerModel.insertMany(Array.from({ length: 1000 }, (_, i) => ({
            fullName: `Seeker ${i}`, email: `s${i}@bulk.test`, passwordHash: "x", skills: skills[i % skills.length]
        })));
        const res = await request(app).post("/api/auth/signup")
            .send({ role: "company", fullName: "HR", email: "hr@x.co", companyName: "Nile", password: "longenough" });
        company = res.body.data.token;
        const job = await request(app).post("/api/jobs").set("Authorization", `Bearer ${company}`).send({
            title: "React Developer", salaryMin: 1, salaryMax: 2, workMode: "remote", city: "Cairo", skills: ["React", "CSS"]
        });
        jobId = job.body.data.id;
    });

    afterAll(async () => {
        await stop();
    });

    it("gives a company its 5 best candidates in well under a second", async () => {
        const started = Date.now();
        const res = await request(app).get(`/api/feed/candidates?jobId=${jobId}`).set("Authorization", `Bearer ${company}`);
        const ms = Date.now() - started;

        expect(res.status).toBe(200);
        expect(res.body.data.candidates).toHaveLength(5);
        expect(res.body.data.candidates[0].fit).toBe(100); // the best matches come first
        expect(ms).toBeLessThan(1000);
    });
});
