// app.js - Core UI Logic & Orchestration
window.EasyNote = window.EasyNote || {};

document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menu-toggle');
    const themeSwitch = document.getElementById('theme-switch');
    const installBtn = document.getElementById('install-app-btn');
    const noteListContainer = document.querySelector('.note-list') || createNoteListContainer();

    function createNoteListContainer() {
        const el = document.createElement('div');
        el.className = 'note-list';
        el.style.marginTop = '24px';
        el.style.overflowY = 'auto';
        const navLinks = document.querySelector('.nav-links');
        if (navLinks && navLinks.parentNode) {
            navLinks.parentNode.insertBefore(el, document.querySelector('.bottom-actions'));
        }
        return el;
    }

    // --- State ---
    let currentNoteId = null;
    let deferredPrompt;

    // --- Sidebar & Theme Logic ---
    menuToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 && !sidebar.contains(e.target) && !menuToggle.contains(e.target) && sidebar.classList.contains('open')) {
            sidebar.classList.remove('open');
        }
    });

    // Theme (keep this logic, it's good)
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeSwitch.checked = true;
    }
    themeSwitch.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.add('dark-mode');
            localStorage.setItem('theme', 'dark');
        } else {
            document.body.classList.remove('dark-mode');
            localStorage.setItem('theme', 'light');
        }
    });

    // PWA Install
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installBtn.classList.remove('hidden');
    });
    installBtn.addEventListener('click', () => {
        installBtn.classList.add('hidden');
        if (deferredPrompt) deferredPrompt.prompt();
    });

    // --- Initialization ---
    const initApp = () => {
        console.log("Initializing App (Offline Mode)");
        refreshNoteList();

        // Auto-select first note if exists and none selected
        const notes = window.EasyNote.db.getAllNotes();
        if (notes.length > 0 && !currentNoteId) {
            selectNote(notes[0]);
        }
    };

    const refreshNoteList = () => {
        const notes = window.EasyNote.db.getAllNotes();
        renderNoteList(notes);
    };

    // --- Rendering ---
    const renderNoteList = (notes) => {
        noteListContainer.innerHTML = '';

        if (notes.length === 0) {
            noteListContainer.innerHTML = '<div style="padding:0 16px; color:var(--text-secondary); font-size:0.9rem;">No notes yet. Create one!</div>';
            return;
        }

        notes.forEach(note => {
            const btn = document.createElement('button');
            btn.className = 'nav-item';
            btn.style.width = '100%';
            if (currentNoteId === note.id) btn.classList.add('active');

            // Extract preview text (strip html)
            const tmp = document.createElement("DIV");
            tmp.innerHTML = note.content;
            let preview = tmp.textContent || tmp.innerText || "";
            preview = preview.substring(0, 30) + (preview.length > 30 ? '...' : '');
            if (!preview.trim()) preview = "Empty note";

            const title = note.title || "Untitled Note";

            btn.innerHTML = `
                <div style="text-align:left; overflow:hidden;">
                    <div style="font-weight:600; white-space:nowrap; text-overflow:ellipsis; overflow:hidden;">${title}</div>
                    <div style="font-size:0.8rem; opacity:0.7;">${preview}</div>
                </div>
            `;

            btn.addEventListener('click', () => {
                selectNote(note);
            });

            noteListContainer.appendChild(btn);
        });
    };

    const selectNote = (note) => {
        currentNoteId = note.id;
        refreshNoteList(); // Re-render to update active state

        if (window.EasyNote.loadNoteInEditor) {
            window.EasyNote.loadNoteInEditor(note);
        }

        if (window.innerWidth <= 768) sidebar.classList.remove('open');
    };

    // --- Global Actions ---
    // New Note
    const newNoteBtn = document.getElementById('new-note-btn');
    if (newNoteBtn) { // Safety check
        newNoteBtn.addEventListener('click', async () => {
            try {
                const id = await window.EasyNote.db.addNote();
                currentNoteId = id;
                refreshNoteList();
                // Find the new note object
                const notes = window.EasyNote.db.getAllNotes();
                const newNote = notes.find(n => n.id === id);
                if (newNote) selectNote(newNote);
            } catch (e) {
                console.error("Error creating note", e);
            }
        });
    }

    // --- Update Handler from Editor ---
    // The editor calls these
    window.EasyNote.onNoteUpdate = async (noteId, data) => {
        await window.EasyNote.db.updateNote(noteId, data);
        // We might want to refresh the list to show updated titles/previews
        // Debounce this in a real app, but for now:
        refreshNoteList();
    };

    window.EasyNote.onNoteDelete = async (noteId) => {
        if (confirm("Are you sure you want to delete this note?")) {
            await window.EasyNote.db.deleteNote(noteId);
            window.EasyNote.clearEditor();
            currentNoteId = null;
            refreshNoteList();
        }
    };

    // Start
    initApp();
});

