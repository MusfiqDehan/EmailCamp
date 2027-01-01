/**
 * Newsletter Configuration
 *
 * Supply your deployment API URL and contact list subscription token.
 * See `config.example.js` for the template; do not commit live tokens.
 */
const NEWSLETTER_CONFIG = {
    API_URL: 'http://localhost:8001/api/v1/public/subscribe/',
    LIST_TOKEN: 'REPLACE_WITH_YOUR_CONTACT_LIST_SUBSCRIPTION_TOKEN',

    MESSAGES: {
        success: 'Welcome aboard!',
        successWithConfirmation: 'Please check your email to confirm your subscription.',
        alreadySubscribed: 'Thanks! Your information has been updated.',
        error: 'Something went wrong. Please try again.',
        invalidEmail: 'Please enter a valid email address.',
        rateLimited: 'Too many requests. Please wait a moment and try again.',
    },

    FEATURES: {
        showOptionalFields: true,
        animateSuccess: true,
        hideFormOnSuccess: false,
    }
};

Object.freeze(NEWSLETTER_CONFIG);
Object.freeze(NEWSLETTER_CONFIG.MESSAGES);
Object.freeze(NEWSLETTER_CONFIG.FEATURES);
