// js/db.js
// Global namespace
window.EasyNote = window.EasyNote || {};

(function () {
    const STORAGE_KEY = 'easynote_data';

    // Helper to get all notes
    const getLocalNotes = () => {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    };

    // Helper to save notes
    const saveLocalNotes = (notes) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    };

    EasyNote.db = {
        // Get all notes (Sync) - In a real app involving callbacks, we mimic async if needed, 
        // but for this simple app, we can just return data or call callback immediately.
        // Keeping callback signature for compatibility with app.js structure if we want minimal changes,
        // but we'll likely simplify app.js too.
        getAllNotes: () => {
            return getLocalNotes().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        },

        // Add a new note
        addNote: async () => {
            const notes = getLocalNotes();
            const now = new Date().toISOString();
            const newNote = {
                id: 'note_' + Date.now(),
                title: '',
                content: '',
                isFavorite: false,
                createdAt: now,
                updatedAt: now
            };
            notes.push(newNote);
            saveLocalNotes(notes);
            return newNote.id;
        },

        // Update an existing note
        updateNote: async (noteId, data) => {
            if (!noteId) return;
            const notes = getLocalNotes();
            const noteIndex = notes.findIndex(n => n.id === noteId);

            if (noteIndex !== -1) {
                notes[noteIndex] = {
                    ...notes[noteIndex],
                    ...data,
                    updatedAt: new Date().toISOString()
                };
                saveLocalNotes(notes);
            }
        },

        // Delete a note
        deleteNote: async (noteId) => {
            let notes = getLocalNotes();
            notes = notes.filter(n => n.id !== noteId);
            saveLocalNotes(notes);
        },

        // Toggle Favorite
        toggleFavorite: async (noteId) => {
            const notes = getLocalNotes();
            const noteIndex = notes.findIndex(n => n.id === noteId);
            if (noteIndex !== -1) {
                notes[noteIndex].isFavorite = !notes[noteIndex].isFavorite;
                saveLocalNotes(notes);
            }
        }
    };
})();

