import { getAgTestRunner, isSubscribed } from '../../helpers.js';

const agTest = getAgTestRunner(window.location);

const WAIT_TIMEOUT_MS = 3000;
const POLL_INTERVAL_MS = 50;
const IMAGE_RETRY_INTERVAL_MS = 500;
const IMAGE_SELECTOR = '#case1 > img';
const SUBSCRIBE_ELEMENT_ID = 'subscribe-to-test-important-vs-urlblock-filter';
const RELOADED_STORAGE_KEY = 'ag-important-vs-urlblock-reloaded';

// Share one counter between both waits so no retry URL repeats within this document.
let imageRetryId = 0;

/**
 * Waits until the condition is met or the deadline expires.
 *
 * @param {Function} condition Condition to check.
 * @param {Function} [onPoll] Action to run before the next poll.
 *
 * @returns {Promise<boolean>} True if the condition was met.
 */
const waitForCondition = (condition, onPoll) => {
    const deadline = Date.now() + WAIT_TIMEOUT_MS;

    return new Promise((resolve) => {
        const check = () => {
            if (condition()) {
                resolve(true);
                return;
            }

            if (Date.now() >= deadline) {
                resolve(false);
                return;
            }

            if (onPoll) {
                onPoll();
            }
            setTimeout(check, POLL_INTERVAL_MS);
        };

        check();
    });
};

/**
 * Checks whether the test image was blocked.
 *
 * @returns {boolean} True if the image was removed or hidden.
 */
const isImageBlocked = () => {
    const image = document.querySelector(IMAGE_SELECTOR);
    return (image === null) || (getComputedStyle(image, null).display === 'none');
};

/**
 * Retries the image request with a unique URL.
 * The first request can finish before the extension updates its engine.
 *
 * @param {HTMLImageElement} image Image to retry.
 * @param {number} retryId Unique request identifier.
 */
const retryImageRequest = (image, retryId) => {
    const retryUrl = new URL(image.src);
    retryUrl.searchParams.set('ag-test-retry', `${Date.now()}-${retryId}`);
    image.setAttribute('src', retryUrl.href);
};

/**
 * Waits for image blocking and retries completed requests while waiting.
 *
 * @returns {Promise<boolean>} True if the image was blocked.
 */
const waitForImageBlocked = () => {
    let nextRetryTime = 0;

    return waitForCondition(isImageBlocked, () => {
        const image = document.querySelector(IMAGE_SELECTOR);
        const now = Date.now();
        if (image && image.complete && now >= nextRetryTime) {
            retryImageRequest(image, imageRetryId);
            imageRetryId += 1;
            nextRetryTime = now + IMAGE_RETRY_INTERVAL_MS;
        }
    });
};

/**
 * Before doing the test, import test-important-vs-urlblock.txt to AdGuard
 */
window.addEventListener('DOMContentLoaded', () => {
    agTest(1, '$important rule vs $urlblock exception', async (assert) => {
        const alreadyReloaded = sessionStorage.getItem(RELOADED_STORAGE_KEY) === 'true';
        sessionStorage.removeItem(RELOADED_STORAGE_KEY);

        if (!alreadyReloaded && !isSubscribed(SUBSCRIBE_ELEMENT_ID)) {
            const imageBlocked = await waitForImageBlocked();

            // Cosmetic rules need a new document after the network engine becomes active.
            if (imageBlocked && !isSubscribed(SUBSCRIBE_ELEMENT_ID)) {
                sessionStorage.setItem(RELOADED_STORAGE_KEY, 'true');
                window.location.reload();
                await new Promise((resolve) => {
                    setTimeout(resolve, WAIT_TIMEOUT_MS);
                });
                // The navigation did not happen, so let the next run retry the reload.
                sessionStorage.removeItem(RELOADED_STORAGE_KEY);
                assert.ok(false, 'The page should reload to apply cosmetic rules, but navigation was suppressed.');
                return;
            }
        }

        const subscriptionReady = await waitForCondition(() => {
            return isSubscribed(SUBSCRIBE_ELEMENT_ID);
        });
        assert.ok(subscriptionReady, 'The test filter subscription should be applied.');

        if (!subscriptionReady) {
            return;
        }

        const imageBlocked = await waitForImageBlocked();
        assert.ok(imageBlocked, 'The image should be blocked: $urlblock should not disable $important.');
    });
});
