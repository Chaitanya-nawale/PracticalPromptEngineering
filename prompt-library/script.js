document.addEventListener('DOMContentLoaded', () => {
    const promptForm = document.getElementById('prompt-form');
    const titleInput = document.getElementById('prompt-title');
    const contentInput = document.getElementById('prompt-content');
    const modelInput = document.getElementById('prompt-model');
    const isCodeInput = document.getElementById('prompt-is-code');
    const promptsContainer = document.getElementById('prompts-container');

    let prompts = JSON.parse(localStorage.getItem('dev_prompts')) || [];

    // Metadata Tracking System Functions
    function estimateTokens(text, isCode) {
        if (typeof text !== 'string') throw new Error('Text must be a string');
        const wordCount = text.trim().split(/\s+/).filter(w => w.length > 0).length;
        const charCount = text.length;
        
        let min = 0.75 * wordCount;
        let max = 0.25 * charCount;
        
        if (isCode) {
            min *= 1.3;
            max *= 1.3;
        }
        
        min = Math.round(min);
        max = Math.round(max);
        
        let confidence = 'high';
        if (max > 5000) {
            confidence = 'low';
        } else if (max >= 1000) {
            confidence = 'medium';
        }
        
        return { min, max, confidence };
    }

    function trackModel(modelName, content, isCode = false) {
        if (!modelName || typeof modelName !== 'string' || modelName.trim() === '') {
            throw new Error('Model name must be a non-empty string');
        }
        if (modelName.length > 100) {
            throw new Error('Model name must be a maximum of 100 characters');
        }
        
        const now = new Date().toISOString();
        
        if (isNaN(new Date(now).getTime())) {
            throw new Error('Failed to generate valid ISO 8601 timestamp');
        }

        return {
            model: modelName.trim(),
            createdAt: now,
            updatedAt: now,
            tokenEstimate: estimateTokens(content, isCode)
        };
    }

    function updateTimestamps(metadata) {
        if (!metadata || !metadata.createdAt) {
            throw new Error('Invalid metadata object');
        }
        
        const now = new Date().toISOString();
        const created = new Date(metadata.createdAt);
        const updated = new Date(now);
        
        if (updated < created) {
            throw new Error('updatedAt cannot be before createdAt');
        }
        
        return {
            ...metadata,
            updatedAt: now
        };
    }

    renderPrompts();

    promptForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = titleInput.value.trim();
        const content = contentInput.value.trim();
        const model = modelInput ? modelInput.value.trim() : 'Unknown';
        const isCode = isCodeInput ? isCodeInput.checked : false;

        if (title && content && model) {
            try {
                const metadata = trackModel(model, content, isCode);
                const newPrompt = {
                    id: Date.now().toString(),
                    title: title,
                    content: content,
                    rating: 0,
                    note: '',
                    metadata: metadata
                };

                prompts.unshift(newPrompt);
                savePrompts();
                renderPrompts();

                promptForm.reset();
                titleInput.focus();
            } catch (error) {
                alert('Error generating prompt metadata: ' + error.message);
            }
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
            if (prompt.metadata) {
                try {
                    prompt.metadata = updateTimestamps(prompt.metadata);
                } catch (e) {
                    console.error(e);
                }
            }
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
            if (prompt.metadata) {
                try {
                    prompt.metadata = updateTimestamps(prompt.metadata);
                } catch (e) {
                    console.error(e);
                }
            }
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
                if (prompt.metadata) {
                    try {
                        prompt.metadata = updateTimestamps(prompt.metadata);
                    } catch (e) {
                        console.error(e);
                    }
                }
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

        const sortedPrompts = [...prompts].sort((a, b) => {
            const dateA = a.metadata?.createdAt ? new Date(a.metadata.createdAt).getTime() : 0;
            const dateB = b.metadata?.createdAt ? new Date(b.metadata.createdAt).getTime() : 0;
            return dateB - dateA;
        });

        if (sortedPrompts.length === 0) {
            promptsContainer.innerHTML = `
                <div class="empty-state">
                    // No prompts found
                </div>
            `;
            return;
        }

        sortedPrompts.forEach(prompt => {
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
            
            let metadataHTML = '';
            if (prompt.metadata) {
                const md = prompt.metadata;
                const createdDate = new Date(md.createdAt).toLocaleString();
                const updatedDate = new Date(md.updatedAt).toLocaleString();
                const confClass = md.tokenEstimate.confidence;
                
                metadataHTML = `
                    <div class="prompt-metadata">
                        <div class="meta-row"><strong>Model:</strong> ${escapeHTML(md.model)}</div>
                        <div class="meta-row"><strong>Created:</strong> <span title="Updated: ${updatedDate}">${escapeHTML(createdDate)}</span></div>
                        <div class="meta-row token-row">
                            <strong>Tokens:</strong> ~${md.tokenEstimate.min}-${md.tokenEstimate.max} 
                            <span class="confidence-badge conf-${confClass}">${confClass} confidence</span>
                        </div>
                    </div>
                `;
            }

            card.innerHTML = `
                <div class="prompt-title">${escapeHTML(prompt.title)}</div>
                ${starsHTML}
                ${metadataHTML}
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

    // --- Export / Import System ---
    const btnExport = document.getElementById('btn-export');
    const btnImport = document.getElementById('btn-import');
    const fileImport = document.getElementById('file-import');

    if (btnExport) {
        btnExport.addEventListener('click', () => {
            const dataToExport = {
                version: "1.0",
                exportTimestamp: new Date().toISOString(),
                statistics: {
                    totalPrompts: prompts.length,
                    averageRating: prompts.length ? (prompts.reduce((acc, p) => acc + (p.rating || 0), 0) / prompts.length).toFixed(1) : 0,
                    mostUsedModel: calculateMostUsedModel(prompts)
                },
                prompts: prompts
            };

            const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `prompts_export_${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    }

    function calculateMostUsedModel(promptList) {
        if (!promptList || promptList.length === 0) return 'None';
        const counts = {};
        let maxCount = 0;
        let mostUsed = 'None';
        promptList.forEach(p => {
            const model = p.metadata?.model || 'Unknown';
            counts[model] = (counts[model] || 0) + 1;
            if (counts[model] > maxCount) {
                maxCount = counts[model];
                mostUsed = model;
            }
        });
        return mostUsed;
    }

    if (btnImport) {
        btnImport.addEventListener('click', () => {
            fileImport.click();
        });
    }

    if (fileImport) {
        fileImport.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const importedData = JSON.parse(event.target.result);
                    
                    if (importedData.version !== "1.0" || !Array.isArray(importedData.prompts)) {
                        throw new Error("Invalid file format. Ensure it's a version 1.0 export file.");
                    }

                    const backup = localStorage.getItem('dev_prompts');

                    const replaceAll = confirm("Do you want to clear your current prompts and replace them entirely with the imported data?\n\n(OK = Replace All, Cancel = Merge with existing)");
                    
                    let newPrompts = [];

                    if (replaceAll) {
                        newPrompts = importedData.prompts;
                    } else {
                        const overwriteDups = confirm("During merge, do you want to overwrite duplicate prompts with the imported version?\n\n(OK = Overwrite duplicates, Cancel = Keep existing duplicates)");
                        
                        const existingMap = new Map(prompts.map(p => [p.id, p]));
                        
                        importedData.prompts.forEach(importedPrompt => {
                            if (existingMap.has(importedPrompt.id)) {
                                if (overwriteDups) {
                                    existingMap.set(importedPrompt.id, importedPrompt);
                                }
                            } else {
                                existingMap.set(importedPrompt.id, importedPrompt);
                            }
                        });
                        
                        newPrompts = Array.from(existingMap.values());
                    }

                    try {
                        prompts = newPrompts;
                        savePrompts();
                        renderPrompts();
                        alert(`Successfully imported ${importedData.prompts.length} prompt(s).`);
                    } catch (saveError) {
                        if (backup) {
                            localStorage.setItem('dev_prompts', backup);
                            prompts = JSON.parse(backup);
                            renderPrompts();
                        }
                        throw new Error("Failed to save imported data. Reverted to backup.");
                    }

                } catch (err) {
                    alert('Import failed: ' + err.message);
                } finally {
                    fileImport.value = '';
                }
            };
            reader.readAsText(file);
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
