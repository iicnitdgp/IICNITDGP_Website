const { verifyTurnstile } = require('../Controller/turnstile.js')

const requireTurnstile = (expectedAction) => {
    
    return async (req, res, next) => {
        const { turnstileToken } = req.body || {};

        const verification = await verifyTurnstile(
            turnstileToken,
            expectedAction
        );

        if (!verification.success) {
            return res.status(403).json({
                success: false,
                message: verification.message
            });
        }

        next();
    };
};

module.exports={requireTurnstile};