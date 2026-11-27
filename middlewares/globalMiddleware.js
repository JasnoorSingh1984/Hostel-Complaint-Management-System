const jwt = require('jsonwebtoken');

const globalMiddleware = (req, res, next) => {

    // Attach user from JWT if present
    const token = req.cookies && req.cookies.token;

    if (token) {
        try {
            const user = jwt.verify(token, process.env.JWT_SECRET);
            res.locals.user = user;
        } catch (err) {
            res.locals.user = null;
        }
    } else {
        res.locals.user = null;
    }

    const flashCookie = req.cookies && req.cookies.flash;
    if (flashCookie) {
        try {
            const flash = typeof flashCookie === 'string' ? JSON.parse(flashCookie) : flashCookie;
            res.locals.error = flash.error || null;
            res.locals.success = flash.success || null;
        } catch (err) {
            res.locals.error = null;
            res.locals.success = null;
        }
        res.clearCookie('flash');
    } else {
        res.locals.error = res.locals.error || null;
        res.locals.success = res.locals.success || null;
    }

    next();
};

module.exports = globalMiddleware;