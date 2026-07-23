document.addEventListener('DOMContentLoaded', () => {
    const promptForm = document.getElementById('prompt-form');
    const titleInput = document.getElementById('prompt-title');
    const contentInput = document.getElementById('prompt-content');
    const promptsContainer = document.getElementById('prompts-container');

    let prompts = JSON.parse(localStorage.getItem('dev_prompts')) || [];

    renderPrompts();

    promptForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = titleInput.value.trim();
        const content = contentInput.value.trim();

        if (title && content) {
            const newPrompt = {
                id: Date.now().toString(),
                title: title,
                content: content
            };

            prompts.unshift(newPrompt);
            savePrompts();
            renderPrompts();

            promptForm.reset();
            titleInput.focus();
        }
    });

    function savePrompts() {
        localStorage.setItem('dev_prompts', JSON.stringify(prompts));
    }

    window.deletePrompt = (id) => {
        prompts = prompts.filter(prompt => prompt.id !== id);
        savePrompts();
        renderPrompts();
    };

    function getPreview(text, wordLimit = 12) {
        const words = text.split(/\s+/);
        if (words.length > wordLimit) {
            return words.slice(0, wordLimit).join(' ') + '...';
        }
        return text;
    }

    function renderPrompts() {
        promptsContainer.innerHTML = '';

        if (prompts.length === 0) {
            promptsContainer.innerHTML = `
                <div class="empty-state">
                    // No prompts found
                </div>
            `;
            return;
        }

        prompts.forEach(prompt => {
            const card = document.createElement('div');
            card.className = 'prompt-card';
            
            const preview = getPreview(prompt.content, 12);
            
            card.innerHTML = `
                <div class="prompt-title">${escapeHTML(prompt.title)}</div>
                <div class="prompt-preview">${escapeHTML(preview)}</div>
                <div class="card-actions">
                    <button class="btn-delete" onclick="deletePrompt('${prompt.id}')">Delete</button>
                </div>
            `;

            promptsContainer.appendChild(card);
        });
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
