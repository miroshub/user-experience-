// makes the video call link for a match
class VideoCallProvider {
    constructor() {
        if (new.target === VideoCallProvider) throw new Error("VideoCallProvider is an interface");
    }

    linkFor(matchId) {
        throw new Error("linkFor not implemented");
    }
}

module.exports = VideoCallProvider;
