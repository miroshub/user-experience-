const crypto = require("crypto");
const VideoCallProvider = require("../../interfaces/VideoCallProvider");

// one jitsi room per match named with a keyed hash so nobody can guess another room
class JitsiMeet extends VideoCallProvider {
    #secret;

    constructor(secret) {
        super();
        this.#secret = secret;
    }

    linkFor(matchId) {
        const room = crypto.createHmac("sha256", this.#secret).update(String(matchId)).digest("hex").slice(0, 20);
        return `https://meet.jit.si/wuzzufny-${room}`;
    }
}

module.exports = JitsiMeet;
