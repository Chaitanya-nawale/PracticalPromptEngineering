document.addEventListener('DOMContentLoaded', () => {
    const promptForm = document.getElementById('prompt-form');
    const titleInput = document.getElementById('prompt-title');
    const contentInput = document.getElementById('prompt-content');
    const promptsContainer = document.getElementById('prompts-container');

    // Load prompts from local storage
    let prompts = JSON.parse(localStorage.getItem('prompts')) || [];

    // Render prompts on initial load
    renderPrompts();

    // Handle form submission
    promptForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = titleInput.value.trim();
        const content = contentInput.value.trim();

        if (title && content) {
            const newPrompt = {
                id: Date.now().toString(),
                title: title,
                content: content,
                createdAt: new Date().toISOString()
            };

            prompts.unshift(newPrompt); // Add to the beginning of the array
            savePrompts();
            renderPrompts();

            // Reset form
            promptForm.reset();
            titleInput.focus();
        }
    });

    // Save prompts to local storage
    function savePrompts() {
        localStorage.setItem('prompts', JSON.stringify(prompts));
    }

    // Delete a prompt
    window.deletePrompt = (id) => {
        prompts = prompts.filter(prompt => prompt.id !== id);
        savePrompts();
        renderPrompts();
    };

    // Copy prompt content to clipboard
    window.copyPrompt = (id) => {
        const prompt = prompts.find(p => p.id === id);
        if (prompt) {
            navigator.clipboard.writeText(prompt.content).then(() => {
                // Find the button and show visual feedback
                const btn = document.querySelector(`button[data-copy-id="${id}"]`);
                if (btn) {
                    const originalText = btn.textContent;
                    btn.textContent = 'Copied!';
                    setTimeout(() => {
                        btn.textContent = originalText;
                    }, 2000);
                }
            }).catch(err => {
                console.error('Failed to copy text: ', err);
            });
        }
    };

    // Render all prompts to the DOM
    function renderPrompts() {
        promptsContainer.innerHTML = '';

        if (prompts.length === 0) {
            promptsContainer.innerHTML = `
                <div class="empty-state">
                    <p>No prompts saved yet. Create your first prompt above!</p>
                </div>
            `;
            return;
        }

        prompts.forEach(prompt => {
            const card = document.createElement('div');
            card.className = 'prompt-card';
            
            card.innerHTML = `
                <div class="prompt-title">${escapeHTML(prompt.title)}</div>
                <div class="prompt-content">${escapeHTML(prompt.content)}</div>
                <div class="card-actions">
                    <button class="btn-copy" data-copy-id="${prompt.id}" onclick="copyPrompt('${prompt.id}')">Copy</button>
                    <button class="btn-delete" onclick="deletePrompt('${prompt.id}')">Delete</button>
                </div>
            `;

            promptsContainer.appendChild(card);
        });
    }

    // Helper to prevent XSS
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
