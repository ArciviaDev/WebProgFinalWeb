
// ---------- LOAD USER INFORMATION ----------

async function loadUser() {

    try {

        const response = await fetch('/api/user');

        // Redirect to login if the user is not logged in
        if (response.status === 401) {

            window.location.href = '/login';
            return;

        }

        if (!response.ok) {

            throw new Error('Could not load user information');

        }

        const user = await response.json();

        // Display the logged-in user's username
        document.getElementById('username').textContent = user.username;

    } catch (error) {

        console.error(error);

    }

}


// ---------- GAME STATUS COLORS ----------

function getStatusClass(status) {

    switch (status) {

        case 'Backlog':

            return 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200';

        case 'Playing':

            return 'bg-sky-100 text-sky-800 dark:bg-cyan-900 dark:text-sky-300';

        case 'Completed':

            return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';

        case 'On Hold':

            return 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200';

        case 'Dropped':

            return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';

        default:

            return 'bg-page text-muted';

    }

}


// ---------- LOAD GAMES ----------

async function loadGames() {

    const gameTableBody = document.getElementById('gameTableBody');

    const gameTableContainer =
        document.getElementById('gameTableContainer');

    const backlogMessage =
        document.getElementById('backlogMessage');


    // Stop if the current page does not contain a game table
    if (!gameTableBody || !gameTableContainer || !backlogMessage) {

        return;

    }


    try {

        const response = await fetch('/api/games');

        // Redirect to login if the session has ended
        if (response.status === 401) {

            window.location.href = '/login';
            return;

        }

        if (!response.ok) {

            throw new Error('Could not retrieve games');

        }

        const games = await response.json();


        // Clear the previous table contents
        gameTableBody.textContent = '';


        // Display a message if the backlog is empty
        if (games.length === 0) {

            backlogMessage.textContent =
                'Your backlog is empty. Add a game to get started!';

            backlogMessage.classList.remove('hidden');

            gameTableContainer.classList.add('hidden');

            return;

        }


        // Hide the message and display the table
        backlogMessage.classList.add('hidden');

        gameTableContainer.classList.remove('hidden');


        // Create a table row for every game
        games.forEach((game) => {


            // ---------- TABLE ROW ----------

            const row = document.createElement('tr');

            row.className =
                'border-t border-outline hover:bg-row-hover transition-colors';


            // ---------- TITLE CELL ----------

            const titleCell = document.createElement('td');

            titleCell.textContent = game.title;

            titleCell.className =
                'p-4 font-semibold text-heading';


            // ---------- GENRE CELL ----------

            const genreCell = document.createElement('td');

            genreCell.textContent = game.genre;

            genreCell.className = 'p-4 text-muted';


            // ---------- PLATFORM CELL ----------

            const platformCell = document.createElement('td');

            platformCell.textContent = game.platform;

            platformCell.className = 'p-4 text-heading';


            // ---------- STATUS CELL ----------

            const statusCell = document.createElement('td');

            statusCell.className = 'p-4';


            // Create the colored status indicator
            const statusBadge = document.createElement('span');

            statusBadge.textContent = game.status;

            statusBadge.className =
                'inline-block px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap '
                + getStatusClass(game.status);

            statusCell.appendChild(statusBadge);


            // ---------- ACTIONS CELL ----------

            const actionsCell = document.createElement('td');

            actionsCell.className = 'p-4';


            // Container for Edit and Delete buttons
            const actionsContainer = document.createElement('div');

            actionsContainer.className =
                'flex items-center gap-2 whitespace-nowrap';


            // ---------- EDIT BUTTON ----------

            const editButton = document.createElement('a');

            editButton.textContent = 'Edit';

            editButton.href = `/edit-game/${game.id}`;

            editButton.className =
                'border border-outline text-secondary px-3 py-2 rounded-lg text-sm font-medium hover:bg-row-hover';

            actionsContainer.appendChild(editButton);


            // ---------- DELETE BUTTON ----------

            const deleteForm = document.createElement('form');

            deleteForm.action = `/delete-game/${game.id}`;

            deleteForm.method = 'POST';


            const deleteButton = document.createElement('button');

            deleteButton.type = 'submit';

            deleteButton.textContent = 'Delete';

            deleteButton.className =
                'border border-danger text-danger px-3 py-2 rounded-lg text-sm font-medium hover:bg-row-hover';


            // Ask for confirmation before deleting a game
            deleteForm.addEventListener('submit', (event) => {

                const confirmed = confirm(
                    `Are you sure you want to delete "${game.title}"?`
                );

                if (!confirmed) {

                    event.preventDefault();

                }

            });


            // Add the Delete button to its form
            deleteForm.appendChild(deleteButton);


            // Add the Delete form beside the Edit button
            actionsContainer.appendChild(deleteForm);


            // Add the action buttons to the actions cell
            actionsCell.appendChild(actionsContainer);


            // ---------- ADD CELLS TO THE ROW ----------

            row.appendChild(titleCell);

            row.appendChild(genreCell);

            row.appendChild(platformCell);

            row.appendChild(statusCell);

            row.appendChild(actionsCell);


            // Add the completed row to the table
            gameTableBody.appendChild(row);

        });

    } catch (error) {

        console.error(error);

        backlogMessage.textContent = 'Failed to load your games.';

        backlogMessage.classList.remove('hidden');

        gameTableContainer.classList.add('hidden');

    }

}


// ---------- INITIALIZE PAGE ----------

loadUser();

loadGames();
