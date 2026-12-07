// ----- CHAPTER STEP BAR ----- //
// One list per chapter. Add the href when a page is forged; null = "not yet forged".
// A page shows the bar with: <nav class="ds-steps" data-chapter="I" data-current="1"></nav>
(function () {
    const CHAPTERS = {
        I: [
            { id: 'hub', label: '📜 I', title: 'Chapter I · Celestial Bodies', href: 'index.html' },
            { id: '0', label: 'I [0]', title: 'Console app in Docker', href: 'c1-0.html' },
            { id: '1', label: 'I [1]', title: 'SQL Server standalone', href: 'c1-1.html' },
            { id: '2', label: 'I [2]', title: 'SQL Server + init DB', href: 'c1-2.html' },
            { id: '3', label: 'I [3]', title: 'Consume DB via console', href: 'c1-3.html' },
            { id: 'skull', label: '☠️', title: 'Minimal API + DB seed — optional… or is it?', href: 'c1-skull.html', cursed: true },
            { id: 'boss', label: '💀 Boss', title: 'Omen of the Lost World', href: 'c1-boss.html' },
        ],
    };

    document.querySelectorAll('.ds-steps').forEach(bar => {
        const steps = CHAPTERS[bar.dataset.chapter] || [];
        steps.forEach(s => {
            const el = document.createElement(s.href ? 'a' : 'span');
            el.className = 'ds-step';
            el.textContent = s.label;
            el.title = s.href ? s.title : s.title + ' — not yet forged';
            if (s.href) el.href = s.href;
            if (!s.href) el.classList.add('locked');
            if (s.cursed) el.classList.add('cursed');
            if (s.id === bar.dataset.current) {
                el.classList.add('current');
                el.setAttribute('aria-current', 'page');
            }
            bar.appendChild(el);
        });
    });
})();
