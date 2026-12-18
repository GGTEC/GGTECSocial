const commands = document.querySelector('#commands');
const search = document.querySelector('#comandos input');
const statusNote = document.querySelector('#comandos [role="status"]');
const costNote = statusNote.textContent;
const empty = document.querySelector('#empty');

function normalize(text) {
    return text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

const rows = Array.from(commands.querySelectorAll('tbody tr'), row => ({
    row,
    text: normalize(Array.from(row.cells, cell => cell.textContent).join(' '))
}));

function filterCommands() {
    const query = normalize(search.value);
    let count = 0;
    for (const { row, text } of rows) {
        row.hidden = !text.includes(query);
        if (!row.hidden) count++;
    }
    empty.hidden = count !== 0;
    const result = count === 1 ? '1 comando encontrado' : `${count} comandos encontrados`;
    statusNote.textContent = query ? result : costNote;
    commands.scrollTop = 0;
}

search.parentElement.hidden = false;
search.addEventListener('input', filterCommands);
window.addEventListener('pageshow', filterCommands);

const feedback = document.querySelector('output');
let clearFeedback;
for (const button of document.querySelectorAll('.games button')) {
    button.addEventListener('click', async () => {
        const code = button.querySelector('code');
        try {
            await navigator.clipboard.writeText(code.textContent);
            feedback.textContent = `${code.textContent} copiado!`;
        } catch {
            // Navegadores sem permissão de escrita ainda permitem a cópia manual.
            getSelection().selectAllChildren(code);
            feedback.textContent = 'Nick selecionado. Use a opção Copiar.';
        }
        clearTimeout(clearFeedback);
        clearFeedback = setTimeout(() => { feedback.textContent = ''; }, 2500);
    });
}

// No celular, voltar à lista mantém o atalho usado na mesma posição.
const mobile = matchMedia('(max-width: 900px)');
let lastLink;
let listOffset = 0;
for (const link of document.querySelectorAll('#profile a[href^="#"]')) {
    link.addEventListener('click', () => {
        lastLink = link;
        listOffset = window.scrollY;
    });
}

window.addEventListener('hashchange', () => {
    feedback.textContent = '';
    if (!mobile.matches || !lastLink) return;
    if (!location.hash || location.hash === '#inicio') {
        lastLink.focus({ preventScroll: true });
        window.scrollTo(0, listOffset);
    }
});
