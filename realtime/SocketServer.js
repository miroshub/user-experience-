const { Server } = require("socket.io");

// every socket logs in with the same token and joins its own room and open chat rooms
class SocketServer {
    #tokenService;
    #userRepository;
    #matchRepository;
    #notifier;

    constructor(tokenService, userRepository, matchRepository, notifier) {
        this.#tokenService = tokenService;
        this.#userRepository = userRepository;
        this.#matchRepository = matchRepository;
        this.#notifier = notifier;
    }

    start(httpServer) {
        const io = new Server(httpServer);
        io.use((socket, next) => this.#logIn(socket, next));
        io.on("connection", socket => this.#onConnect(socket));
        this.#notifier.attach(io);
        return io;
    }

    async #logIn(socket, next) {
        try {
            const payload = this.#tokenService.verify(socket.handshake.auth?.token);
            const user = payload ? await this.#userRepository.findById(payload.sub) : null;
            if (!user || user.getAccountState() === "suspended") return next(new Error("Please log in"));
            socket.data.userId = user.getUserId();
            next();
        } catch {
            next(new Error("Please log in"));
        }
    }

    #onConnect(socket) {
        socket.join(`user:${socket.data.userId}`);

        // the client asks to watch one chat and only its two members get in
        socket.on("match:join", async (matchId, answer) => {
            const match = await this.#matchRepository.findById(matchId);
            const allowed = match !== null && match.involves(socket.data.userId);
            if (allowed) socket.join(`match:${matchId}`);
            if (typeof answer === "function") answer({ ok: allowed });
        });

        socket.on("match:leave", matchId => {
            socket.leave(`match:${matchId}`);
        });
    }
}

module.exports = SocketServer;
