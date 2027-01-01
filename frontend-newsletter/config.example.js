/**
 * Newsletter Configuration Template
 *
 * Copy this file to `config.js` and supply your deployment API URL and
 * contact list subscription token. Never commit live tokens to version control.
 */
const NEWSLETTER_CONFIG = {
    API_URL: 'https://emailcampaign-api.musfiqdehan.com/api/v1/public/subscribe/',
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
