# Practical Prompt Engineering - Prompt Library

A lightweight, dependency-free local Prompt Library web application built as part of hands-on learning for the **Practical Prompt Engineering for Developers** course.

This application allows developers to organize, search, copy, rate, annotate, export, and import AI prompts locally with complete privacy and zero external server dependencies.

---

## 🔗 Links & References

- **Course Link**: [Practical Prompt Engineering Course](https://master.dev/courses/prompt-engineering/)
- **Live Reference Course Material**: [Practical Prompt Engineering Live Site](https://sgoldfarb2.github.io/practical-prompt-engineering/)
- **Reference GitHub Repository**: [sgoldfarb2-fem / practical-prompt-engineering-code-exercise (reference-project)](https://github.com/sgoldfarb2-fem/practical-prompt-engineering-code-exercise/tree/reference-project)

---

## ✨ Features

- **Prompt Management**: Create, view, search, and delete AI prompts with titles and full prompt content.
- **Card Preview**: Automatic content truncation on cards for easy browsing.
- **One-Click Clipboard Copy**: Copy full prompt content (or title + prompt) to clipboard instantly.
- **5-Star Rating System**: Rate prompts from 1 to 5 stars (persisted locally).
- **Per-Prompt Notes**: Attach multiple plain-text notes to individual prompts with add, edit, and delete functionality.
- **100% Local Persistence**: All data is stored securely in the browser's `localStorage`.
- **JSON Export & Import**: Full backup, export, and import capabilities with versioned schema validation, statistics metadata, conflict resolution, and rollback safety.

---

## 🛠️ Tech Stack

- **HTML5**: Semantic document structure.
- **CSS3**: Custom dark developer theme, responsive flex/grid layouts, micro-animations, and glassmorphism styling.
- **Vanilla JavaScript (ES6+)**: Zero external dependencies or build pipelines.
- **Web Storage API**: `localStorage` for offline-first persistent state.

---

## 📁 File Structure

```text
.
├── index.html        # Main HTML layout & application structure
├── styles.css        # Custom dark developer styling & responsive layout rules
├── app.js            # Core application logic, event handlers & storage manager
└── README.md         # Project documentation & course reference
```

---

## 🚀 Getting Started

### Prerequisites

No build tools, `npm`, or node servers are required. All you need is a modern web browser.

### Running Locally

1. Clone or navigate to the repository directory:
   ```bash
   cd "PracticalPromptEngineering"
   ```
2. Open `index.html` in your web browser, or launch using VS Code's **Live Server** extension.

---

## 💾 Data Format & Storage Specifications

### 1. Prompts Schema (`localStorage.getItem('prompts')`)

Saved prompts are stored as a JSON array of objects:

```json
{
  "id": "prompt-uuid-1730829000000",
  "title": "Blog Outline Generator",
  "content": "You are an expert content strategist...",
  "createdAt": 1730829000000,
  "rating": 5
}
```

### 2. Notes Schema (`localStorage.getItem('promptNotes.v1')`)

Notes are stored under key `promptNotes.v1` as a key-value dictionary mapping prompt IDs to arrays of note objects:

```json
{
  "prompt-uuid-1730829000000": [
    {
      "noteId": "note-1730829000100",
      "promptId": "prompt-uuid-1730829000000",
      "text": "Remember to adjust tone for a technical audience.",
      "createdAt": 1730829000000,
      "updatedAt": 1730829000000
    }
  ]
}
```

---

## 📦 JSON Export / Import Specification

### Export Schema (`v1`)

When exporting data, the app generates a timestamped file (e.g. `prompt-library-export-2026-07-23T12-00-00-000Z.json`):

```json
{
  "version": 1,
  "exportedAt": "2026-07-23T12:00:00.000Z",
  "stats": {
    "totalPrompts": 12,
    "averageRating": 4.5,
    "mostUsedModel": "gpt-4o-mini"
  },
  "prompts": [
    {
      "id": "prompt-uuid-1",
      "title": "Code Reviewer",
      "content": "Review the following code for security & performance...",
      "createdAt": 1730829000000,
      "rating": 5
    }
  ],
  "notes": {
    "prompt-uuid-1": [
      {
        "noteId": "note-1",
        "promptId": "prompt-uuid-1",
        "text": "Works best with concise diff snippets.",
        "createdAt": 1730829000000,
        "updatedAt": 1730829000000
      }
    ]
  }
}
```

### Import Handling & Validation

1. **Version Check**: Ensures compatibility (`version: 1`).
2. **Structural Validation**: Checks prompt object schemas, date formats, and data integrity.
3. **Referential Integrity**: Confirms all note `promptId` references map to valid prompts.
4. **Conflict Modes**:
   - **Merge Mode**: Prompts with duplicate IDs prompt for individual resolution (overwrite vs keep). Notes are merged by `noteId`.
   - **Replace Mode**: Replaces existing prompts and notes entirely after successful validation.
5. **Rollback Guarantee**: In-memory backup snapshots allow state restoration if validation fails during import.

---

## 🎯 Learning Objectives

- Mastering prompt engineering techniques (zero-shot, few-shot, role prompting, chain-of-thought).
- Developing localized AI-assisted workflows.
- Managing client-side application state and offline data synchronization.
- Building AI developer tools with clean vanilla web technologies.

---

## 📝 License

This project is created for educational purposes following the [Practical Prompt Engineering Course](https://master.dev/courses/prompt-engineering/).
