
// ---------- LOAD SINGLE GAME ----------

// Retrieve the existing game information
async function loadGame() {

    // Retrieve the game ID from the current URL
    const gameId = window.location.pathname.split('/').pop();

    // Retrieve the HTML elements
    const editGameForm = document.getElementById('editGameForm');
    const editMessage = document.getElementById('editMessage');

    try {

        // Request the specific game from the server
        const response = await fetch(`/api/games/${gameId}`);

        // Redirect to login if the session has expired
        if (response.status === 401) {

            window.location.href = '/login';
            return;

        }

        // Check if the game was found
        if (response.status === 404) {

            editMessage.textContent = 'Game not found.';
            return;

        }

        // Check if the request failed
        if (!response.ok) {

            throw new Error('Could not retrieve game');

        }

        // Convert the JSON response into a JavaScript object
        const game = await response.json();

        // Populate the form with existing game information
        document.getElementById('title').value = game.title;
        document.getElementById('genre').value = game.genre;
        document.getElementById('platform').value = game.platform;
        document.getElementById('status').value = game.status;

        // Set the destination of the form submission
        editGameForm.action = `/edit-game/${game.id}`;

        // Hide the loading message
        editMessage.classList.add('hidden');

        // Display the edit form
        editGameForm.classList.remove('hidden');

    } catch (error) {

        console.error(error);

        editMessage.textContent = 'Failed to load game information.';

    }

}

// Execute the function when the page loads
loadGame();
