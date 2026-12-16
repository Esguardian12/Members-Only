const pool = require("./pool");

async function createUser(firstName, lastName, username, hashedPassword) {
    await pool.query(
        `INSERT INTO users (first_name, last_name, username, password)
        VALUES ($1, $2, $3, $4)`,
        [firstName, lastName, username, hashedPassword]
    );
}

async function getUserByUsername(username) {
    const { rows } = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
    return rows[0];
}

async function getUserById(id) {
    const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    return rows[0];
}

async function grantMemberShip(userId) {
    await pool.query("UPDATE users SET membership_status = TRUE WHERE id = $1", [userId]);
}

async function grantAdmin(userId) {
    await pool.query(
        "UPDATE users SET is_admin = TRUE, membership_status = TRUE WHERE id = $1",
        [userId]
    );
}

// Message queries
async function getAllMessages() {
    const { rows } = await pool.query(`
        SELECT
            message.id,
            messages.title,
            messages.text,
            messages.timestamp,
            users.first_name,
            users.last_name
        FROM employees
        JOIN users ON messages.user_id = users_id
        ORDER BY messages.timestamp DESC
        `);
    return rows;
}

async function createMessage(title, text, userId) {
    await pool.query(
        "INSERT INTO messages (title, text, user_id) VALUES ($1, $2, $3)",
        [title, Text, userId]
    );
}

module.exports = {
    createUser,
    getUserByUsername,
    getUserById,
    grantMembership,
    grantAdmin,
    getAllMessages,
    createMessage,
    deleteMessage,
};