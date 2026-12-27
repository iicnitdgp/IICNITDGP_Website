const TURNSTILE_VERIFY_URL =
    "https://challenges.cloudflare.com/turnstile/v0/siteverify";

const verifyTurnstile = async (token, expectedAction) => {
    try {
        if (!token || typeof token !== "string") {
            return {
                success: false,
                message: "CAPTCHA token is missing"
            };
        }

        if (!process.env.TURNSTILE_SECRET_KEY) {
            console.error("Turnstile secret key is not configured");

            return {
                success: false,
                message: "CAPTCHA verification is unavailable"
            };
        }

        const response = await fetch(TURNSTILE_VERIFY_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                secret: process.env.TURNSTILE_SECRET_KEY,
                response: token
            }),
            signal: AbortSignal.timeout(5000)
        });

        if (!response.ok) {
            return {
                success: false,
                message: "CAPTCHA verification service unavailable"
            };
        }

        const result = await response.json();

        if (!result.success) {
            console.error(
                "Turnstile verification failed:",
                result["error-codes"]
            );

            return {
                success: false,
                message: "CAPTCHA verification failed"
            };
        }

        if (
            result.hostname !==
            process.env.TURNSTILE_EXPECTED_HOSTNAME
        ) {
            return {
                success: false,
                message: "Invalid CAPTCHA hostname"
            };
        }

        if (result.action !== expectedAction) {
            return {
                success: false,
                message: "Invalid CAPTCHA action"
            };
        }

        return { success: true };

    } catch (error) {
        console.error("Turnstile error:", error.message);

        return {
            success: false,
            message: "CAPTCHA verification unavailable"
        };
    }
};

module.exports = {verifyTurnstile};