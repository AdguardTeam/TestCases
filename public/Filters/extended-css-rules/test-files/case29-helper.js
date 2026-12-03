import { COMPUTED_STYLE_TIMEOUT_MS, waitForComputedStyleApplied } from '../../helpers.js';

window.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const deadlineParam = Number(params.get('deadline'));
    const conditionDeadline = params.has('deadline') && Number.isFinite(deadlineParam)
        ? deadlineParam
        : Date.now() + COMPUTED_STYLE_TIMEOUT_MS;
    const getRemainingConditionTimeout = () => Math.max(
        0,
        Math.min(COMPUTED_STYLE_TIMEOUT_MS, conditionDeadline - Date.now()),
    );

    if (mode === 'hiding') {
        const applied = await waitForComputedStyleApplied(
            document,
            '#case29',
            'display',
            'none',
            getRemainingConditionTimeout(),
        );
        window.parent.postMessage({ type: 'adg-case29-hiding', applied }, '*');
        return;
    }

    // Both sequential checks share the page deadline, capped by the usual condition budget.
    const pipelineApplied = await waitForComputedStyleApplied(
        document,
        '#case29-pipeline-marker',
        'display',
        'none',
        getRemainingConditionTimeout(),
    );
    const exceptionApplied = await waitForComputedStyleApplied(
        document,
        '#case29',
        'display',
        'block',
        getRemainingConditionTimeout(),
    );
    window.parent.postMessage({
        type: 'adg-case29-exception',
        pipelineApplied,
        exceptionApplied,
    }, '*');
});
