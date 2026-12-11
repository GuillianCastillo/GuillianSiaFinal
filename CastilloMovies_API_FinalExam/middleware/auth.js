const { auth } = require("../configuration/firebaseConfig");
async function verifyUser(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) return res.status(401).json({ message: "Authentication required" });
    req.user = await auth.verifyIdToken(token);
    next();
  } catch (_error) {
    return res.status(401).json({ message: "Invalid or expired Firebase token" });
  }
}
module.exports = verifyUser;
