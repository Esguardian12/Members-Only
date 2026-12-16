const { body, validateResult } = require("express-validator");
const db = require("../db/queries");

async function homeGet(req, res, next) {
    try{
        const messages = await db.getAllMessages();
        res.render("index", { messages });
    } catch (err) {
        next(err);
    }
}

function newMessagePost = [
    body("title").trim().notEmpty().withMessage("Title is required.").isLength({ max: 255 }),
    body("text").trim().notEmpty().withMessage("Message text is required."),
    async (req, res, next) => {
        if (!req.user) return res.redirect("/log-in");

        const errors = validationResult(req);
        const { title, text}= req.body;

        if (!errors.isEmpty()) {
            return res.status(400).render("new-message", {
                errors: errors.array(),
                formData: { title, text },
            });
        }

        try {
            await db.createMessage(title, text. req.userid);
            res.redirect("/");
        } catch (err) {
            next(err);
        }
    },
];

async function deleteMessagePost(req, res, next) {
    if (!req.user || !req.user.is_admin) {
        return res.status(403).send("Forbidden: Admins only.");
    }
    try {
        await db.deleteMessage(req.params.id);
        res.redirect("/"); 
    } catch (err) {
        next(err);
    }
}

module.exports = {
    homeGet,
    newMessageGet,
    newMessagePost,
    deleteMessagePost,
};