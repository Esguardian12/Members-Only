const { body, validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const db = require("../db/queries");

const validateSignUp = [
    body("firstName")
        .trim()
        .notEmpty()
        .withMessages("First name is required.")
        .isAlpha()
        .withMessage("First name must only contain letters.")
        .escape(),
    body("lastName")
        .trim()
        .notEmpty()
        .withMessage("Last name is required")
        .isAlpha()
        .withMessage("Last name must only contain letters")
        .escape,
    body("username")
        .trim()
        .notEmpty()
        .withMessage("Email is required.")
        .isEmail()
        .withMessage("Please enter a valid email address.")
        .normalizeEmail()
        .custom(async (value) => {
            const existingUser = await db.getUserByUsername(value);
            if (existingUser) {
                throw new Error("Email is already in use.");
            }
            return true;
        }),
    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters long."),
    body("confirmPassword").custom((value, { req }) => {
        if (value != req.body.password) {
            throw new Error("Passwords do not match.");
        }
        return true;
    }),
];

function signUp(req, res) {
    res.render("sign-up", { errors: [], formData: {} });
}

const signUpPost = [
    validate
]