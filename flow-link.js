// flow-link.js
// Show the "Go to Challenge" link next to the Reset Flow button when the flow reaches the final step.
// It detects the final step by watching for the Reset button becoming visible, or by an optional
// data attribute `data-final-step="true"` on the controls container.

(function () {
    const resetButton = document.getElementById('reset-button');
    const challengeLink = document.getElementById('challenge-link');
    const challenge2Link = document.getElementById('challenge2-link');
    const controls = document.getElementById('controls');

    if (!resetButton || !challengeLink || !controls) return;

    // Helper to show/hide the link
    function updateLink() {
        // If the controls container marks final step explicitly, respect it
        const resetVisible = window.getComputedStyle(resetButton).display !== 'none';

        // dataset flags allow the flow to indicate which links should be shown
        const showLevel1 = controls.dataset.showLevel1 === 'true';
        const showLevel2 = controls.dataset.showLevel2 === 'true';

        // If finalStep is explicitly set, show links based on flags; otherwise show when reset is visible
        const shouldShow = controls.dataset.finalStep === 'true' ? true : resetVisible;

    if (challengeLink) challengeLink.style.display = (shouldShow && (showLevel1 || !controls.dataset.hasOwnProperty('showLevel1'))) ? '' : 'none';

    // Level 2 link should only be shown if level1 completion flag is present in localStorage
    const level1Completed = localStorage.getItem('netconfigcon_level1_completed') === 'true';
    if (challenge2Link) challenge2Link.style.display = (shouldShow && (showLevel2 || !controls.dataset.hasOwnProperty('showLevel2')) && level1Completed) ? '' : 'none';
    }

    // Observe style attribute changes on the reset button (for inline style display toggles)
    const observer = new MutationObserver(updateLink);

    observer.observe(resetButton, { attributes: true, attributeFilter: ['style', 'class'] });

    // Also observe changes to the controls container for dataset changes
    const controlsObserver = new MutationObserver(updateLink);
    controlsObserver.observe(controls, { attributes: true, attributeFilter: ['data-final-step'] });

    // Initial check
    document.addEventListener('DOMContentLoaded', updateLink);
    // Also run on load in case scripts run before DOMContentLoaded
    updateLink();
}());
