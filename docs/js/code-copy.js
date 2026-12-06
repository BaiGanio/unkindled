// ----- COPY BUTTONS ----- //
// Adds a copy button to each code block label (.ds-code-label).
// Skips the map (📂) and output (👁️) blocks: nothing to run there.
(function () {
    const SKIP = ['📂', '👁️'];

    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (e) {
            // Fallback for file:// pages or old browsers
            const area = document.createElement('textarea');
            area.value = text;
            document.body.appendChild(area);
            area.select();
            const ok = document.execCommand('copy');
            area.remove();
            return ok;
        }
    }

    document.querySelectorAll('.ds-code').forEach(block => {
        const label = block.querySelector('.ds-code-label');
        const code = block.querySelector('pre code');
        if (!label || !code) return;
        if (SKIP.some(s => label.textContent.trim().startsWith(s))) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ds-copy';
        btn.title = 'Copy';
        btn.setAttribute('aria-label', 'Copy code');
        btn.innerHTML = '<i class="bi bi-clipboard"></i>';
        btn.addEventListener('click', async () => {
            const ok = await copyText(code.innerText);
            btn.innerHTML = ok ? '<i class="bi bi-check2"></i>' : '<i class="bi bi-x"></i>';
            btn.classList.toggle('done', ok);
            setTimeout(() => {
                btn.innerHTML = '<i class="bi bi-clipboard"></i>';
                btn.classList.remove('done');
            }, 1500);
        });
        label.appendChild(btn);
    });
})();
