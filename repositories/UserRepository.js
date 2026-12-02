const mongoose = require("mongoose");
const { UserModel, SeekerModel, CompanyModel, AdminModel } = require("../models/UserModel");
const UserFactory = require("../domain/UserFactory");

const modelsByRole = { seeker: SeekerModel, company: CompanyModel, admin: AdminModel };

// the only class that reads or writes users and it turns documents into domain objects
class UserRepository {
    async create(user, passwordHash) {
        const Model = modelsByRole[user.getRole()];
        const doc = await Model.create({ ...this.#toDocument(user), passwordHash });
        return this.#toDomain(doc);
    }

    async findById(id) {
        if (!mongoose.isValidObjectId(id)) return null;
        const doc = await UserModel.findById(id);
        return doc ? this.#toDomain(doc) : null;
    }

    async findManyByIds(ids) {
        const docs = await UserModel.find({ _id: { $in: ids } });
        return docs.map(doc => this.#toDomain(doc));
    }

    // active seekers for company candidate cards skipping ones already swiped on
    async findSeekers({ excludeIds = [] }, limit) {
        const docs = await SeekerModel.find({ _id: { $nin: excludeIds }, accountState: "active" })
            .sort({ createdAt: -1 })
            .limit(limit);
        return docs.map(doc => this.#toDomain(doc));
    }

    // login is an email or phone and the hash is returned for the auth service only
    async findByLogin(login) {
        const value = login.trim();
        const doc = await UserModel.findOne({ $or: [{ email: value.toLowerCase() }, { phone: value }] });
        if (!doc) return null;
        return { user: this.#toDomain(doc), passwordHash: doc.passwordHash };
    }

    async existsWithEmail(email) {
        return (await UserModel.exists({ email: email.trim().toLowerCase() })) !== null;
    }

    async existsWithPhone(phone) {
        return (await UserModel.exists({ phone: phone.trim() })) !== null;
    }

    // fields that are stored but not on the domain class
    async update(user, extraFields = {}) {
        const Model = modelsByRole[user.getRole()];
        const doc = await Model.findByIdAndUpdate(
            user.getUserId(),
            { ...this.#toDocument(user), ...extraFields },
            { returnDocument: "after", runValidators: true }
        );
        return doc ? this.#toDomain(doc) : null;
    }

    // search by name company or email and the text is escaped
    async search(text, limit) {
        const filter = { accountState: { $ne: "deleted" }, role: { $ne: "admin" } };
        if (text) {
            const pattern = new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
            filter.$or = [{ fullName: pattern }, { email: pattern }, { companyName: pattern }];
        }
        const docs = await UserModel.find(filter).sort({ createdAt: -1 }).limit(limit);
        return docs.map(doc => this.#toDomain(doc));
    }

    // checks the password again before deleting an account
    async findPasswordHash(id) {
        const doc = await UserModel.findById(id, { passwordHash: 1 });
        return doc ? doc.passwordHash : null;
    }

    // the account stays as deleted user and contact details and files are removed
    async anonymise(user, unusableHash) {
        const Model = modelsByRole[user.getRole()];
        await Model.updateOne({ _id: user.getUserId() }, {
            $set: { ...this.#toDocument(user), passwordHash: unusableHash, idDocumentId: null },
            $unset: { email: "", phone: "" }
        });
    }

    #toDocument(user) {
        const doc = {
            fullName: user.getFullName(),
            isVerified: user.getIsVerified(),
            verifiedAt: user.getVerifiedAt(),
            accountState: user.getAccountState(),
            ...user.getProfileFields()
        };
        // leave empty contact fields out so the unique indexes skip them
        if (user.getEmail()) doc.email = user.getEmail();
        if (user.getPhone()) doc.phone = user.getPhone();
        return doc;
    }

    #toDomain(doc) {
        const data = doc.toObject();
        return UserFactory.createUser(data.role, { ...data, userId: data._id.toString() });
    }
}

module.exports = UserRepository;
