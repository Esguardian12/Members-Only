const { body, validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const passport = require("../config/passport");
const db = require("../db/queries");

const validateSignUp = [
  body("firstName").trim().notEmpty().withMessage("First name is required.").isAlpha().escape(),
  body("lastName").trim().notEmpty().withMessage("Last name is required.").isAlpha().escape(),
  body("username")
    .trim()
    .isEmail()
    .withMessage("Valid email is required.")
    .normalizeEmail()
    .custom(async (value) => {
      const existing = await db.getUserByUsername(value);
      if (existing) throw new Error("Email already in use.");
      return true;
    }),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters."),
  body("confirmPassword").custom((value, { req }) => {
    if (value !== req.body.password) throw new Error("Passwords do not match.");
    return true;
  }),
];

function signUpGet(req, res) {
    res.render("sign-up", { errors: [], formData: {} });
}

const signUpPost = [
    validateSignUp,
    async (req, res, next) => {
        const errors = validationResult(req);
        const { firstName, lastName, username, password } = req.body;

        if (!errors.isEmpty()) {
            return res.render("sign-up", { 
                errors: errors.array(), 
                formData: { firstName, lastName, username },
        });
    }
        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            await db.createUser(firstName, lastName, username, hashedPassword);
            res.direct("/");
        } catch (err) {
            return next(err);
        }
    },
];

function logInGet(req, res) {
    const messages = req.session.messages || [];
    req.session.messages = [];
    res.render("log-in", { messages });
}

const logInPost = passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/log-in",
    failureMessage: true,
});

const logOutGet(req, res, next) {
    req.logout((err) => {
        if (err) return next(err);
        res.direct("/");
    });
}

function joinClubGet(req, res) {
    if (!req.user) return res.redirect("/log-in");
    res.render("join-club", { error: null });
}

async function joinClubPost(req, res, next) {
    if (!req.user) return res.redirect("/log-in");
    const { passcode } = req.body;

    try{
        if (passcode == process.env.ADMIN_PASSCODE) {
            await db.grantAdmin(req.user.id);
            return res.redirect("/"); 
        }
        if (passcode === process.env.CLUB_PASSCODE) {
            await db.grantMembership(req.user.id);
            return res.redirect("/");
        }
        res.status(400).render("join-club", { error: "Incorrect secret passcode." });
    } catch (err) {
        next(err);
    }
}


module.exports = {
    signUpGet,
    signUpPost,
    logInGet,
    logInPost,
    logOutGet,
    joinClubGet,
    joinClubPost,
};