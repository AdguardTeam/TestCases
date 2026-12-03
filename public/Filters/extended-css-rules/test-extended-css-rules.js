/* eslint-disable no-undef */

import {
    COMPUTED_STYLE_TIMEOUT_MS,
    getAgTestRunner,
    waitIframeLoad,
    waitForStyleApplied,
    waitForComputedStyleApplied,
} from '../helpers.js';

const agTest = getAgTestRunner(window.location);

// Firefox can clamp async completion timers to 1000 ms in a background tab.
// Reserve two such delays there and leave 1000 ms for reporting in other browsers.
const pageBudgetMs = navigator.userAgent.includes('Firefox') ? 1000 : 4000;
const pageDeadline = Date.now() + pageBudgetMs;
const getRemainingPageTime = () => Math.max(0, pageDeadline - Date.now());
let extendedCssApplied = false;

QUnit.begin(async () => {
    extendedCssApplied = await waitForComputedStyleApplied(
        document,
        '#case1',
        'display',
        'none',
        getRemainingPageTime(),
    );
});

/**
 * Before doing the test, import test-extended-css-rules.txt to AdGuard
 */
window.addEventListener('DOMContentLoaded', () => {
    agTest(1, 'simple :has()', (assert) => {
        assert.ok(extendedCssApplied, 'The Extended CSS rules should be applied before the testcases run');
        assert.equal(window.getComputedStyle(case1).display, 'none');
    });

    agTest(2, 'simple :contains()', (assert) => {
        assert.equal(window.getComputedStyle(case2).display, 'none');
    });

    agTest(3, 'simple :matches-css()', (assert) => {
        assert.equal(window.getComputedStyle(case3).display, 'none');
    });

    agTest(4, 'simple :matches-css-after()', (assert) => {
        assert.equal(window.getComputedStyle(case4).display, 'none');
    });

    agTest(5, 'simple :matches-css-before()', (assert) => {
        assert.equal(window.getComputedStyle(case5).display, 'none');
    });

    agTest(6, 'simple :has-text()', (assert) => {
        assert.equal(window.getComputedStyle(case6).display, 'none');
    });

    agTest(7, 'simple :-abp-has()', (assert) => {
        assert.equal(window.getComputedStyle(case7).display, 'none');
    });

    agTest(8, 'simple :-abp-contains()', (assert) => {
        assert.equal(window.getComputedStyle(case8).display, 'none');
    });

    agTest(9, 'simple regex :contains', (assert) => {
        assert.equal(window.getComputedStyle(case9).display, 'none');
    });

    agTest(10, 'simple regex :matches-css()', (assert) => {
        assert.equal(window.getComputedStyle(case10).display, 'none');
    });

    agTest(11, 'simple regex :matches-css-after()', (assert) => {
        assert.equal(window.getComputedStyle(case11).display, 'none');
    });

    agTest(12, 'simple regex :matches-css-before()', (assert) => {
        assert.equal(window.getComputedStyle(case12).display, 'none');
    });

    agTest(13, 'simple selector followed by descendant combinator', (assert) => {
        assert.equal(window.getComputedStyle(case13).display, 'none');
    });

    agTest(14, 'simple selector followed by children combinator', (assert) => {
        assert.equal(window.getComputedStyle(case14).display, 'none');
    });

    agTest(15, 'simple selector followed by adjacent sibling combinator', (assert) => {
        assert.equal(window.getComputedStyle(case15).display, 'none');
    });

    agTest(16, 'simple selector followed by general sibling combinator', (assert) => {
        assert.equal(window.getComputedStyle(case16).display, 'none');
    });

    agTest(17, 'un-tokenizable complex selector', (assert) => {
        assert.equal(window.getComputedStyle(case17).display, 'none');
    });

    agTest(18, ':xpath()', (assert) => {
        assert.equal(window.getComputedStyle(case18).display, 'none');
    });

    agTest(19, ':nth-ancestor()', (assert) => {
        assert.equal(window.getComputedStyle(case19).display, 'none');
    });

    agTest(20, ':upward(selector)', (assert) => {
        assert.equal(window.getComputedStyle(case20).display, 'none');
    });

    agTest(21, ':upward(number)', (assert) => {
        assert.equal(window.getComputedStyle(case21).display, 'none');
    });

    agTest(22, 'rules injection into iframe with localsource', async (assert) => {
        const frame = document.querySelector('#case22 > #frame1');

        // Wait until the frame is loaded or the page deadline expires.
        await Promise.race([
            waitIframeLoad(frame),
            new Promise((resolve) => { setTimeout(resolve, getRemainingPageTime()); }),
        ]);

        const innerDoc = frame.contentDocument || frame.contentWindow.document;
        const isOk = await waitForStyleApplied(
            innerDoc,
            '#inframe1',
            'display',
            'none',
            getRemainingPageTime(),
        );

        assert.ok(
            isOk,
            'Extended CSS rules should work inside of iframes with local source',
        );
        // clean up test frame
        frame.style.cssText = 'display:none!important;';
    });

    agTest(23, 'multiple regex :contains()', (assert) => {
        const baseElem = document.querySelector('#case23');
        const testElems = baseElem.querySelectorAll('.case23');
        assert.equal(testElems.length, 5);
        testElems.forEach((el) => {
            assert.equal(window.getComputedStyle(el).display, 'none');
        });
    });

    agTest(24, ':matches-attr()', (assert) => {
        const case24 = document.querySelector('#case24 > #test-matches-attr-match');
        assert.equal(window.getComputedStyle(case24).display, 'none');
    });

    agTest(25, ':matches-property()', (assert) => {
        const case25 = document.querySelector('#case25 > #test-matches-property-match');
        assert.equal(window.getComputedStyle(case25).display, 'none');
    });

    agTest(26, ':remove() pseudo-class', (assert) => {
        const target = document.querySelector('#case26');
        assert.notOk(target);
    });

    agTest(27, 'remove pseudo-property', (assert) => {
        const target = document.querySelector('#case27');
        assert.notOk(target);
    });

    agTest(28, ':is() pseudo-class', (assert) => {
        const case28 = document.querySelector('#case28 > #test-is-any-matches3');
        assert.equal(window.getComputedStyle(case28).display, 'none');
    });

    agTest(29, 'pseudo-class :has() for extended-css rule exception', async (assert) => {
        const helperMessageTimeoutMs = Math.min(
            COMPUTED_STYLE_TIMEOUT_MS + 1000,
            getRemainingPageTime(),
        );
        const { hostname } = window.location;
        const isLocalTest = hostname === 'local.testcases.agrd.dev';
        const isPagesProductionTest = hostname === 'adguard-testcases.pages.dev';
        const isProductionTest = hostname === 'testcases.agrd.dev' || isPagesProductionTest;
        if (hostname.endsWith('.adguard-testcases.pages.dev')) {
            assert.ok(
                false,
                'Case 29 cannot prove its hiding rule on a preview because the exception applies to pages.dev',
            );
            return;
        }
        if (!isLocalTest && !isProductionTest) {
            assert.ok(false, `Case 29 does not support ${hostname}; use production or the documented local setup`);
            return;
        }
        const adgCheckPromise = waitForComputedStyleApplied(
            document,
            '#subscribe-to-test-extended-css-rules-filter',
            'display',
            'none',
            getRemainingPageTime(),
        );

        // Use separate origins to check the hiding rule before its exception.
        const localPort = window.location.port ? `:${window.location.port}` : '';
        const hidingOrigin = isLocalTest ? window.location.origin : 'https://testcases.agrd.dev';
        let exceptionOrigin = isLocalTest
            ? `${window.location.protocol}//local.pages.dev${localPort}`
            : 'https://adguard-testcases.pages.dev';
        if (isPagesProductionTest) {
            exceptionOrigin = window.location.origin;
        }
        const helperPath = '/Filters/extended-css-rules/test-files/case29-helper.html';

        const waitForMessage = (type, origin) => {
            return new Promise((resolve) => {
                const timer = setTimeout(() => {
                    // eslint-disable-next-line @typescript-eslint/no-use-before-define
                    cleanup();
                    resolve({
                        applied: false,
                        pipelineApplied: false,
                        exceptionApplied: false,
                    });
                }, helperMessageTimeoutMs);

                function cleanup() {
                    clearTimeout(timer);
                    // eslint-disable-next-line @typescript-eslint/no-use-before-define
                    window.removeEventListener('message', onMessage);
                }

                function onMessage(event) {
                    if (event.origin === origin && event.data?.type === type) {
                        cleanup();
                        resolve(event.data);
                    }
                }

                window.addEventListener('message', onMessage);
            });
        };
        const createHelperFrame = (url) => {
            const frame = document.createElement('iframe');
            frame.src = url;
            document.querySelector('.container').appendChild(frame);
            return frame;
        };

        const hidingResultPromise = waitForMessage('adg-case29-hiding', hidingOrigin);
        const exceptionResultPromise = waitForMessage('adg-case29-exception', exceptionOrigin);
        const hidingFrame = createHelperFrame(`${hidingOrigin}${helperPath}?mode=hiding&deadline=${pageDeadline}`);
        const exceptionFrame = createHelperFrame(
            `${exceptionOrigin}${helperPath}?mode=exception&deadline=${pageDeadline}`,
        );
        const [adgCheck, hidingResult, exceptionResult] = await Promise.all([
            adgCheckPromise,
            hidingResultPromise,
            exceptionResultPromise,
        ]);

        assert.ok(adgCheck, 'The test filter should hide the subscription marker');
        assert.ok(
            hidingResult.applied,
            'The Extended CSS hiding rule should hide the element before the exception is enabled',
        );
        assert.ok(
            exceptionResult.pipelineApplied,
            'The Extended CSS rules should run in the exception helper',
        );
        assert.ok(
            exceptionResult.exceptionApplied,
            'The Extended CSS exception should make the element visible',
        );
        hidingFrame.remove();
        exceptionFrame.remove();
    });
});
