
const authClient = window.supabaseClient;

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const authForms = document.getElementById("authForms");
const userPanel = document.getElementById("userPanel");
const userEmail = document.getElementById("userEmail");
const authMessage = document.getElementById("authMessage");

function showMessage(message) {
    authMessage.textContent = message;
}

function updateAuthUI(user) {
    if (user) {
        authForms.hidden = true;
        userPanel.hidden = false;
        userEmail.textContent = user.email;
        showMessage("Your account is connected! 💜");
    } else {
        authForms.hidden = false;
        userPanel.hidden = true;
        userEmail.textContent = "";
    }
}

// SIGN UP
signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    showMessage("Creating your account...");

    const { data, error } = await authClient.auth.signUp({
        email,
        password
    });

    if (error) {
        showMessage(error.message);
        return;
    }

    if (data.session) {
        updateAuthUI(data.user);
        showMessage("Account created successfully! 💜");
    } else {
        showMessage("Check your email to confirm your account.");
    }

    signupForm.reset();
});

// LOGIN
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    showMessage("Logging in...");

    const { data, error } = await authClient.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        showMessage(error.message);
        return;
    }

    updateAuthUI(data.user);
    loginForm.reset();
});

// LOGOUT
document.getElementById("logoutButton").addEventListener("click", async () => {
    const { error } = await authClient.auth.signOut();

    if (error) {
        showMessage(error.message);
        return;
    }

    updateAuthUI(null);
    showMessage("You have logged out.");
});

// RESTORE LOGIN SESSION
async function checkLogin() {
    const { data, error } = await authClient.auth.getSession();

    if (error) {
        showMessage(error.message);
        return;
    }

    updateAuthUI(data.session?.user || null);
}

authClient.auth.onAuthStateChange((event, session) => {
    updateAuthUI(session?.user || null);
});

checkLogin();
