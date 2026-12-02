const Message = require("../domain/Message");

// messages system cards and the video call
class ChatService {
    #messageRepository;
    #matchRepository;
    #matchGuard;
    #videoCalls;
    #notifier;

    constructor(messageRepository, matchRepository, matchGuard, videoCalls, notifier) {
        this.#messageRepository = messageRepository;
        this.#matchRepository = matchRepository;
        this.#matchGuard = matchGuard;
        this.#videoCalls = videoCalls;
        this.#notifier = notifier;
    }

    async list(user, matchId) {
        await this.#matchGuard.load(user, matchId);
        return this.#messageRepository.findForMatch(matchId);
    }

    // saves the message then sends it live to both sides
    async send(user, matchId, text, now = new Date()) {
        const match = await this.#matchGuard.load(user, matchId);
        match.requireOpen();

        const message = new Message({ matchId, sender: user.getUserId(), text }).send(now);
        const statusBefore = match.getStatus();
        match.recordActivity(match.sideOf(user.getUserId()), now);

        const saved = await this.#messageRepository.create(message);
        await this.#matchRepository.save(match);

        this.#notifier.toMatch(match, "message:new", { matchId, messageId: saved.getMessageId() });
        if (match.getStatus() !== statusBefore) this.statusChanged(match);
        return saved;
    }

    // makes the call link for this match and a card tells the other side to join
    async startCall(user, matchId, now = new Date()) {
        const match = await this.#matchGuard.load(user, matchId);
        match.requireOpen();
        match.recordActivity(match.sideOf(user.getUserId()), now);
        await this.#matchRepository.save(match);
        await this.postNotice(match, "call", `${nameOf(user)} started a video call`, null, now);
        return this.callLink(match);
    }

    callLink(match) {
        return this.#videoCalls.linkFor(match.getMatchId());
    }

    // system cards never count as a reply
    async postNotice(match, kind, text, interviewId = null, now = new Date()) {
        const notice = Message.notice(match.getMatchId(), kind, text, interviewId);
        notice.setSentAt(now);
        const saved = await this.#messageRepository.create(notice);
        this.#notifier.toMatch(match, "message:new", { matchId: match.getMatchId(), messageId: saved.getMessageId() });
        return saved;
    }

    // something on the match changed so both sides reload it
    statusChanged(match) {
        this.#notifier.toMatch(match, "match:status", { matchId: match.getMatchId(), status: match.getStatus() });
    }

    // a notice outside the chat shown as a toast
    notifyUsers(userIds, match, text) {
        this.#notifier.toUsers(userIds, "notice:new", { matchId: match.getMatchId(), text });
    }
}

// the company name for companies and the full name for everyone else
function nameOf(user) {
    if (user.getRole() === "company") return user.getCompanyName() || user.getFullName();
    return user.getFullName();
}

ChatService.nameOf = nameOf;

module.exports = ChatService;
