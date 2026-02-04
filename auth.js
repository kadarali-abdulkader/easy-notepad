// auth.js - Authentication & Data Sync

document.addEventListener('DOMContentLoaded', () => {
    const loginBtn = document.getElementById('login-btn');
    const userProfile = document.getElementById('user-profile');

    // --- Auth Functions ---
    const signIn = () => {
        if (!firebase.apps.length) return;

        const provider = new firebase.auth.GoogleAuthProvider();
        firebase.auth().signInWithPopup(provider)
            .then((result) => {
                console.log("Logged in:", result.user);
            })
            .catch((error) => {
                console.error("Login failed:", error);
                alert("Login failed: " + error.message);
            });
    };

    const signOut = () => {
        firebase.auth().signOut();
    };

    // --- Event Listeners ---
    loginBtn.addEventListener('click', signIn);

    // --- Auth State Observer ---
    if (typeof firebase !== 'undefined' && firebase.apps.length) {
        firebase.auth().onAuthStateChanged((user) => {
            if (user) {
                // User is signed in
                userProfile.innerHTML = `
                    <div style="display:flex; align-items:center; gap:10px; width:100%;">
                        <img src="${user.photoURL}" style="width:32px; height:32px; border-radius:50%;">
                        <div style="flex:1; overflow:hidden;">
                            <div style="font-weight:600; font-size:0.9rem; white-space:nowrap; text-overflow:ellipsis; overflow:hidden;">${user.displayName}</div>
                            <div style="font-size:0.7rem; color:var(--text-secondary);">Online</div>
                        </div>
                        <button id="logout-btn" class="icon-btn" title="Logout">
                            <span class="material-icons-round">logout</span>
                        </button>
                    </div>
                `;
                document.getElementById('logout-btn').addEventListener('click', signOut);

                // Initialize App with User
                if (window.EasyNote && window.EasyNote.initApp) {
                    window.EasyNote.initApp(user);
                }

                // Trigger Data Sync Loading here
                console.log("Syncing data for user:", user.uid);
            } else {
                // User is signed out
                userProfile.innerHTML = `
                    <button id="login-btn" class="btn btn-primary full-width">
                        <span class="material-icons-round">login</span> Login with Gmail
                    </button>
                `;
                // Re-bind login listener
                document.getElementById('login-btn').addEventListener('click', signIn);

                // Reset App
                if (window.EasyNote && window.EasyNote.resetApp) {
                    window.EasyNote.resetApp();
                }
            }
        });
    }
});
