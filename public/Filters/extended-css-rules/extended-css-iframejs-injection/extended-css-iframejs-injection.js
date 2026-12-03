import {
    getAgTestRunner,
    waitIframeLoad,
    waitForStyleApplied,
} from '../../helpers.js';

const agTest = getAgTestRunner(window.location);

/**
 * Before doing the test, import extended-css-iframejs-injection.txt to AdGuard
 */
window.addEventListener('load', () => {
    agTest(1, 'rules injection into iframe created by JS (with URL)', async (assert) => {
        const frame = document.querySelector('#case1 > #frame1');

        // Wait until the frame was fully loaded.
        await waitIframeLoad(frame);

        const innerDoc = frame.contentDocument || frame.contentWindow.document;
        const isOk = await waitForStyleApplied(innerDoc, '#inframe1', 'display', 'none');

        assert.ok(
            isOk,
            'Extended CSS rules should work inside of iframes created by JS',
        );
    });

    agTest(2, 'rules injection into iframe created by JS (about:blank)', async (assert) => {
        const frame = document.querySelector('#case2 > #frame2');

        // Wait until the frame was fully loaded.
        await waitIframeLoad(frame);

        const innerDoc = frame.contentDocument || frame.contentWindow.document;
        const isOk = await waitForStyleApplied(innerDoc, '#inframe2', 'display', 'none');

        assert.ok(
            isOk,
            'Extended CSS rules should work inside of iframes created by JS',
        );
    });

    agTest(3, 'rules injection into iframe created by JS (about:srcdoc)', async (assert) => {
        const frame = document.querySelector('#case3 > #frame3');

        // Wait until the frame was fully loaded.
        await waitIframeLoad(frame);

        const innerDoc = frame.contentDocument || frame.contentWindow.document;
        const isOk = await waitForStyleApplied(innerDoc, '#inframe3', 'display', 'none');

        assert.ok(
            isOk,
            'Extended CSS rules should work inside of iframes created by JS',
        );
    });
});
