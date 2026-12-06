// ----- BLADE (LANGUAGE) PICKER ----- //
// The player picks C# or TypeScript once. The choice is saved in the browser.
// CSS in css/common.css hides the other language (html[data-blade]).
(function () {
    const KEY = 'unkindled-blade';
    const BLADES = ['cs', 'ts'];
    // A link can force a blade: c1-0.html?blade=ts
    let saved = new URLSearchParams(location.search).get('blade');
    if (!BLADES.includes(saved)) {
        try { saved = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
    }
    const blade = BLADES.includes(saved) ? saved : 'cs';

    // The hide rules live here (not in a .css file), so an old cached stylesheet cannot break them.
    const style = document.createElement('style');
    style.textContent = `
html[data-blade="cs"] .ds-code.ts, html[data-blade="cs"] .ts-only,
html[data-blade="ts"] .ds-code.cs, html[data-blade="ts"] .cs-only { display: none !important; }
.ds-blade-picker .ds-blade { min-width: 170px; margin: 0 6px; }
.ds-blade-picker .ds-blade.active { background: var(--ds-gold); color: #000; border-color: var(--ds-gold); }
`;
    document.head.appendChild(style);
    document.documentElement.dataset.blade = blade;

    function choose(next) {
        if (!BLADES.includes(next)) return;
        document.documentElement.dataset.blade = next;
        try { localStorage.setItem(KEY, next); } catch (e) { /* private mode */ }
        document.querySelectorAll('.ds-blade').forEach(b => {
            const on = b.dataset.blade === next;
            b.classList.toggle('active', on);
            b.setAttribute('aria-selected', on);
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.ds-blade').forEach(b =>
            b.addEventListener('click', () => choose(b.dataset.blade)));
        choose(document.documentElement.dataset.blade);
    });
})();
