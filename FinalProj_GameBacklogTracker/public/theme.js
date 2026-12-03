
// ---------- LOAD SAVED THEME ----------

// Retrieve the previously selected theme
const savedTheme = localStorage.getItem('theme');

// Enable dark mode if it was previously selected
if (savedTheme === 'dark') {

    document.documentElement.classList.add('dark');

}

// ---------- UPDATE THEME BUTTON ----------

function updateThemeButton() {

    const themeButton = document.getElementById('themeToggle');

    // Stop if the current page has no theme button
    if (!themeButton) {

        return;

    }

    // Check if dark mode is currently enabled
    const isDark = document.documentElement.classList.contains('dark');

    // Update the button text
    if (isDark) {

        themeButton.textContent = '☀ Light Mode';

    } else {

        themeButton.textContent = '☾ Dark Mode';

    }

}

// ---------- TOGGLE THEME ----------

function toggleTheme() {

    // Add or remove the dark class
    document.documentElement.classList.toggle('dark');

    // Check the current theme
    const isDark = document.documentElement.classList.contains('dark');

    // Save the selected theme
    if (isDark) {

        localStorage.setItem('theme', 'dark');

    } else {

        localStorage.setItem('theme', 'light');

    }

    // Update the button text
    updateThemeButton();

}

// ---------- INITIALIZE THEME BUTTON ----------

document.addEventListener('DOMContentLoaded', () => {

    const themeButton = document.getElementById('themeToggle');

    if (themeButton) {

        themeButton.addEventListener('click', toggleTheme);

        updateThemeButton();

    }

});
