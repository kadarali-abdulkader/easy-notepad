// editor.js - Rich Text Editor Logic
window.EasyNote = window.EasyNote || {};

document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const editor = document.getElementById('editor');
    const noteTitle = document.getElementById('note-title');
    const deleteBtn = document.getElementById('delete-note-btn');
    const shareBtn = document.getElementById('share-note-btn');
    const emptyState = document.getElementById('empty-state');
    const toolbar = document.getElementById('toolbar');

    let currentNoteId = null;
    let saveTimeout = null;

    // --- Exposed Methods ---

    window.EasyNote.loadNoteInEditor = (note) => {
        currentNoteId = note.id;

        // UI
        emptyState.classList.add('hidden');
        toolbar.classList.add('active');
        noteTitle.disabled = false;
        deleteBtn.disabled = false;
        shareBtn.disabled = false;

        // Content
        noteTitle.value = note.title || '';
        editor.innerHTML = note.content || '';

        // Reset save status
        document.getElementById('save-status').innerText = "Saved";
    };

    window.EasyNote.clearEditor = () => {
        currentNoteId = null;
        emptyState.classList.remove('hidden');
        toolbar.classList.remove('active');
        noteTitle.disabled = true;
        deleteBtn.disabled = true;
        shareBtn.disabled = true;
        noteTitle.value = '';
        editor.innerHTML = '';
        document.getElementById('save-status').innerText = "";
    };

    // --- interaction ---
    function triggerSave() {
        if (!currentNoteId) return;

        document.getElementById('save-status').innerText = "Saving...";
        document.getElementById('save-status').classList.add('show');

        if (saveTimeout) clearTimeout(saveTimeout);

        saveTimeout = setTimeout(() => {
            const data = {
                title: noteTitle.value,
                content: editor.innerHTML
            };

            if (window.EasyNote.onNoteUpdate) {
                window.EasyNote.onNoteUpdate(currentNoteId, data).then(() => {
                    document.getElementById('save-status').innerText = "Saved";
                });
            }
        }, 1000); // 1s debounce
    }

    editor.addEventListener('input', triggerSave);
    noteTitle.addEventListener('input', triggerSave);

    deleteBtn.addEventListener('click', () => {
        if (currentNoteId && window.EasyNote.onNoteDelete) {
            window.EasyNote.onNoteDelete(currentNoteId);
        }
    });

    // --- Formatting Tools ---
    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (btn.id === 'insert-image-btn') return;
            e.preventDefault();
            const cmd = btn.dataset.cmd;
            if (cmd) {
                document.execCommand(cmd, false, null);
                editor.focus();
                triggerSave();
            }
        });
    });

    // Image Handling
    document.getElementById('insert-image-btn').addEventListener('click', () => {
        const url = prompt("Enter Image URL");
        if (url) {
            document.execCommand('insertImage', false, url);
            triggerSave();
        }
    });
});
