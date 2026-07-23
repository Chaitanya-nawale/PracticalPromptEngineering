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
                content: content,
                rating: 0,
                note: ''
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

    window.setRating = (id, rating) => {
        const prompt = prompts.find(p => p.id === id);
        if (prompt) {
            prompt.rating = prompt.rating === rating ? 0 : rating;
            savePrompts();
            renderPrompts();
        }
    };

    window.highlightStars = (promptId, rating) => {
        const container = document.getElementById(`rating-${promptId}`);
        if (!container) return;
        const stars = container.querySelectorAll('.star');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add('hover-filled');
            } else {
                star.classList.remove('hover-filled');
            }
        });
    };

    window.resetStars = (promptId) => {
        const container = document.getElementById(`rating-${promptId}`);
        if (!container) return;
        const stars = container.querySelectorAll('.star');
        stars.forEach(star => star.classList.remove('hover-filled'));
    };

    window.saveNote = (id) => {
        const prompt = prompts.find(p => p.id === id);
        if (prompt) {
            const noteContent = document.getElementById(`note-${id}`).value;
            prompt.note = noteContent;
            savePrompts();
            const btn = document.getElementById(`save-note-btn-${id}`);
            const originalText = btn.textContent;
            btn.textContent = 'Saved!';
            btn.classList.add('saved');
            setTimeout(() => {
                btn.textContent = originalText;
                btn.classList.remove('saved');
            }, 1500);
        }
    };

    window.clearNote = (id) => {
        if(confirm('Are you sure you want to clear this note?')) {
            const prompt = prompts.find(p => p.id === id);
            if (prompt) {
                prompt.note = '';
                savePrompts();
                renderPrompts();
            }
        }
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
            const currentRating = prompt.rating || 0;
            
            let starsHTML = `<div class="prompt-rating" id="rating-${prompt.id}" onmouseout="resetStars('${prompt.id}')">`;
            for (let i = 1; i <= 5; i++) {
                const filledClass = i <= currentRating ? 'filled' : '';
                starsHTML += `<span class="star ${filledClass}" 
                                    onclick="setRating('${prompt.id}', ${i})"
                                    onmouseover="highlightStars('${prompt.id}', ${i})">★</span>`;
            }
            starsHTML += `</div>`;
            
            card.innerHTML = `
                <div class="prompt-title">${escapeHTML(prompt.title)}</div>
                ${starsHTML}
                <div class="prompt-preview">${escapeHTML(preview)}</div>
                
                <div class="prompt-note-section">
                    <label for="note-${prompt.id}">Notes:</label>
                    <textarea id="note-${prompt.id}" class="prompt-note" placeholder="Add a note...">${escapeHTML(prompt.note || '')}</textarea>
                    <div class="note-actions">
                        <button id="save-note-btn-${prompt.id}" class="btn-note-save" onclick="saveNote('${prompt.id}')">Save Note</button>
                        <button class="btn-note-clear" onclick="clearNote('${prompt.id}')">Clear</button>
                    </div>
                </div>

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
