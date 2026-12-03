
// Load environment variables from the .env file
require('dotenv').config();

// Import Express
const express = require('express');

// Import the path module
const path = require('path');

// Import bcrypt for password hashing
const bcrypt = require('bcrypt');

// Import express-session for login sessions
const session = require('express-session');

// Import the MySQL database connection
const db = require('./db');

// Create the Express application
const app = express();

// Set the port number
const PORT = process.env.PORT || 3000;


// ---------- MIDDLEWARE ----------

// Allow the server to receive HTML form data
app.use(express.urlencoded({ extended: true }));

// Allow the server to receive JSON data
app.use(express.json());

// Configure login sessions
app.use(session({

    name: 'backlog.sid',

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24
    }

}));

// Allow access to files inside the public folder
app.use(express.static(path.join(__dirname, 'public')));



// ---------- AUTHENTICATION MIDDLEWARE ----------

// Check whether the user is logged in
function requireLogin(req, res, next) {

    // If the user does not have a login session
    if (!req.session.userId) {

        return res.redirect('/login');

    }

    // Allow the user to continue
    next();

}


// ---------- DATABASE TEST ----------

// Create a temporary route to test the database
app.get('/test-db', (req, res) => {

    // Execute a simple SQL query
    db.query('SELECT 1', (err, results) => {

        // Check if the database connection failed
        if (err) {
            console.error(err);

            return res.status(500).send(
                'Database connection failed.'
            );
        }

        // Display a message if the connection works
        res.send('Database connected successfully!');
    });
});


// ---------- REGISTER PAGE ----------

// Display the registration page
app.get('/register', (req, res) => {

    res.sendFile(
        path.join(__dirname, 'public', 'register.html')
    );

});




// ---------- REGISTER ENDPOINT ----------

app.post('/register', async (req, res) => {

    const {
        username,
        email,
        password,
        confirmPassword
    } = req.body;


    // Check that all fields contain valid text
    if (
        typeof username !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        typeof confirmPassword !== 'string' ||
        !username ||
        !email ||
        !password ||
        !confirmPassword
    ) {

        return res.redirect(
            '/register?error=missingFields'
        );

    }


    // Remove unnecessary spaces
    const cleanUsername = username.trim();

    const cleanEmail = email.trim();


    // Validate username and email
    if (
        !cleanUsername ||
        cleanUsername.length > 50 ||
        cleanEmail.length > 100 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {

        return res.redirect(
            '/register?error=invalidRegistration'
        );

    }


    // Check that the passwords match
    if (password !== confirmPassword) {

        return res.redirect(
            '/register?error=passwordMismatch'
        );

    }


    // Check minimum password length
    if (password.length < 8) {

        return res.redirect(
            '/register?error=passwordTooShort'
        );

    }


    // Check bcrypt password length limit
    if (Buffer.byteLength(password, 'utf8') > 72) {

        return res.redirect(
            '/register?error=passwordTooLong'
        );

    }


    try {

        // Check whether the account already exists
        const [existingUsers] = await db.promise().query(

            'SELECT id FROM users WHERE username = ? OR email = ?',

            [cleanUsername, cleanEmail]

        );


        if (existingUsers.length > 0) {

            return res.redirect(
                '/register?error=duplicateAccount'
            );

        }


        // Hash the password
        const hashedPassword = await bcrypt.hash(

            password,

            10

        );


        // Insert the new user into MySQL
        await db.promise().query(

            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',

            [cleanUsername, cleanEmail, hashedPassword]

        );


        // Successful registration
        res.redirect('/login?success=registered');


    } catch (error) {

        console.error(error);


        // Handle duplicate database entries
        if (error.code === 'ER_DUP_ENTRY') {

            return res.redirect(
                '/register?error=duplicateAccount'
            );

        }


        res.redirect(
            '/register?error=registrationFailed'
        );

    }

});



// ---------- LOGIN PAGE ----------

// Display the login page
app.get('/login', (req, res) => {

    // If the user is already logged in
    if (req.session.userId) {

        return res.redirect('/dashboard');

    }

    // Otherwise, display the login page
    res.sendFile(
        path.join(__dirname, 'public', 'login.html')
    );

});




// ---------- LOGIN ENDPOINT ----------

app.post('/login', async (req, res) => {

    const { username, password } = req.body;


    // Validate the submitted information
    if (
        typeof username !== 'string' ||
        typeof password !== 'string' ||
        !username.trim() ||
        !password ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {

        return res.redirect(
            '/login?error=invalidCredentials'
        );

    }


    try {

        // Find the user in the database
        const [users] = await db.promise().query(

            'SELECT id, username, password_hash FROM users WHERE username = ?',

            [username.trim()]

        );


        // Check if the user exists
        if (users.length === 0) {

            return res.redirect(
                '/login?error=invalidCredentials'
            );

        }


        const user = users[0];


        // Compare the submitted password
        const passwordMatch = await bcrypt.compare(

            password,

            user.password_hash

        );


        // Incorrect password
        if (!passwordMatch) {

            return res.redirect(
                '/login?error=invalidCredentials'
            );

        }


        // Create a new login session
        req.session.regenerate((error) => {

            if (error) {

                console.error(error);

                return res.redirect(
                    '/login?error=loginFailed'
                );

            }


            // Store the user's information
            req.session.userId = user.id;

            req.session.username = user.username;


            // Save the session before redirecting
            req.session.save((error) => {

                if (error) {

                    console.error(error);

                    return res.redirect(
                        '/login?error=loginFailed'
                    );

                }


                // Successful login
                res.redirect('/dashboard');

            });

        });

    } catch (error) {

        console.error(error);

        res.redirect('/login?error=loginFailed');

    }

});



// ---------- DASHBOARD ENDPOINT ----------

// Display the protected dashboard page
app.get('/dashboard', requireLogin, (req, res) => {

    // Prevent caching of the protected page
    res.set('Cache-Control', 'no-store');

    // Display the dashboard
    res.sendFile(
        path.join(__dirname, 'private', 'dashboard.html')
    );

});


// ---------- USER INFORMATION ENDPOINT ----------

// Return the currently logged-in user's information
app.get('/api/user', (req, res) => {

    // Prevent caching of user information
    res.set('Cache-Control', 'no-store');

    // Check if the user is logged in
    if (!req.session.userId) {

        return res.status(401).json({
            error: 'Not logged in'
        });

    }

    // Return the user's session information
    res.json({
        id: req.session.userId,
        username: req.session.username
    });

});



// ---------- LOGOUT ENDPOINT ----------

app.post('/logout', (req, res) => {

    req.session.destroy((error) => {

        // Check whether logout failed
        if (error) {

            console.error(error);

            return res.redirect(
                '/dashboard?error=logoutFailed'
            );

        }


        // Remove the session cookie
        res.clearCookie('backlog.sid', {

            path: '/',

            httpOnly: true,

            secure: false,

            sameSite: 'lax'

        });


        // Redirect to login with a success message
        res.redirect('/login?success=loggedOut');

    });

});



// ---------- ADD GAME PAGE ----------

// Display the protected Add Game page
app.get('/add-game', requireLogin, (req, res) => {

    // Prevent caching of the protected page
    res.set('Cache-Control', 'no-store');

    // Display the Add Game page
    res.sendFile(
        path.join(__dirname, 'private', 'add-game.html')
    );

});



// ---------- ADD GAME ENDPOINT ----------

app.post('/add-game', requireLogin, async (req, res) => {

    // Retrieve information from the Add Game form
    const { title, genre, platform, status } = req.body || {};

    // Check if all fields contain text values
    if (typeof title !== 'string' ||
        typeof genre !== 'string' ||
        typeof platform !== 'string' ||
        typeof status !== 'string') {

        return res.redirect('/add-game?error=invalidGame');

    }

    // Remove unnecessary spaces
    const cleanTitle = title.trim();
    const cleanGenre = genre.trim();

    // Check if the title and genre are empty
    if (!cleanTitle || !cleanGenre) {

        return res.redirect('/add-game?error=missingFields');

    }

    // Check the maximum length of the title and genre
    if (cleanTitle.length > 150 || cleanGenre.length > 100) {

        return res.redirect('/add-game?error=gameTooLong');

    }

    // List of valid platforms
    const validPlatforms = [
        'PC',
        'PlayStation',
        'Xbox',
        'Nintendo',
        'Mobile',
        'Other'
    ];

    // List of valid game statuses
    const validStatuses = [
        'Backlog',
        'Playing',
        'Completed',
        'On Hold',
        'Dropped'
    ];

    // Check if the selected platform is valid
    if (!validPlatforms.includes(platform)) {

        return res.redirect('/add-game?error=invalidPlatform');

    }

    // Check if the selected status is valid
    if (!validStatuses.includes(status)) {

        return res.redirect('/add-game?error=invalidStatus');

    }

    // Retrieve the logged-in user's ID
    const userId = req.session.userId;

    try {

        // Insert the new game into the database
        await db.promise().query(
            'INSERT INTO games (user_id, title, genre, platform, status) VALUES (?, ?, ?, ?, ?)',
            [userId, cleanTitle, cleanGenre, platform, status]
        );

        // Display a message in the server terminal
        console.log('Game added successfully for user ID:', userId);

        // Return the user to the dashboard
        res.redirect('/dashboard?success=gameAdded');

    } catch (error) {

        // Display the database error in the terminal
        console.error(error);

        // Display an error message
        res.redirect('/add-game?error=addFailed');

    }

});



// ---------- GET GAMES ENDPOINT ----------

app.get('/api/games', async (req, res) => {

    // Prevent caching of private game information
    res.set('Cache-Control', 'no-store');

    // Check if the user is logged in
    if (!req.session.userId) {

        return res.status(401).json({
            error: 'Not logged in'
        });

    }

    // Retrieve the logged-in user's ID
    const userId = req.session.userId;

    try {

        // Retrieve games belonging to the logged-in user
        const [games] = await db.promise().query(
            'SELECT id, title, genre, platform, status FROM games WHERE user_id = ? ORDER BY id ASC',
            [userId]
        );

        // Return the games as JSON
        res.json(games);

    } catch (error) {

        // Display the database error in the terminal
        console.error(error);

        // Return an error response
        res.status(500).json({
            error: 'Failed to retrieve games'
        });

    }

});



// ---------- EDIT GAME PAGE ----------

app.get('/edit-game/:id', requireLogin, async (req, res) => {

    // Prevent caching of the protected page
    res.set('Cache-Control', 'no-store');

    // Retrieve the game ID from the URL
    const gameId = Number(req.params.id);

    // Retrieve the logged-in user's ID
    const userId = req.session.userId;

    // Check if the game ID is valid
    if (!Number.isSafeInteger(gameId) || gameId <= 0) {

        return res.redirect('/dashboard?error=gameNotFound');

    }

    try {

        // Check if the game belongs to the logged-in user
        const [games] = await db.promise().query(
            'SELECT id FROM games WHERE id = ? AND user_id = ?',
            [gameId, userId]
        );

        // Check if the game exists
        if (games.length === 0) {

            return res.redirect('/dashboard?error=gameNotFound');

        }

        // Display the protected Edit Game page
        res.sendFile(
            path.join(__dirname, 'private', 'edit-game.html')
        );

    } catch (error) {

        console.error(error);

        res.redirect('/dashboard?error=serverError');

    }

});



// ---------- GET SINGLE GAME ENDPOINT ----------

app.get('/api/games/:id', async (req, res) => {

    // Prevent caching of private game information
    res.set('Cache-Control', 'no-store');

    // Check if the user is logged in
    if (!req.session.userId) {

        return res.status(401).json({
            error: 'Not logged in'
        });

    }

    // Retrieve the game ID and user ID
    const gameId = Number(req.params.id);
    const userId = req.session.userId;

    // Check if the game ID is valid
    if (!Number.isSafeInteger(gameId) || gameId <= 0) {

        return res.status(400).json({
            error: 'Invalid game ID'
        });

    }

    try {

        // Retrieve the specific game belonging to the user
        const [games] = await db.promise().query(
            'SELECT id, title, genre, platform, status FROM games WHERE id = ? AND user_id = ?',
            [gameId, userId]
        );

        // Check if the game exists
        if (games.length === 0) {

            return res.status(404).json({
                error: 'Game not found'
            });

        }

        // Return the specific game as JSON
        res.json(games[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Failed to retrieve game'
        });

    }

});



// ---------- UPDATE GAME ENDPOINT ----------

app.post('/edit-game/:id', requireLogin, async (req, res) => {

    // Retrieve the game ID and user ID
    const gameId = Number(req.params.id);
    const userId = req.session.userId;

    // Retrieve information from the Edit Game form
    const { title, genre, platform, status } = req.body || {};

    // Check if the game ID is valid
    if (!Number.isSafeInteger(gameId) || gameId <= 0) {

        return res.redirect('/dashboard?error=gameNotFound');

    }

    // Check if all fields contain text values
    if (typeof title !== 'string' ||
        typeof genre !== 'string' ||
        typeof platform !== 'string' ||
        typeof status !== 'string') {

        return res.redirect(`/edit-game/${gameId}?error=invalidGame`);

    }

    // Remove unnecessary spaces
    const cleanTitle = title.trim();
    const cleanGenre = genre.trim();

    // Check if the title and genre are empty
    if (!cleanTitle || !cleanGenre) {

        return res.redirect(`/edit-game/${gameId}?error=missingFields`);    

    }

    // Check the maximum length of the title and genre
    if (cleanTitle.length > 150 || cleanGenre.length > 100) {

        return res.redirect(`/edit-game/${gameId}?error=gameTooLong`);

    }

    // List of valid platforms
    const validPlatforms = [
        'PC',
        'PlayStation',
        'Xbox',
        'Nintendo',
        'Mobile',
        'Other'
    ];

    // List of valid game statuses
    const validStatuses = [
        'Backlog',
        'Playing',
        'Completed',
        'On Hold',
        'Dropped'
    ];

    // Check if the platform is valid
    if (!validPlatforms.includes(platform)) {

        return res.redirect(`/edit-game/${gameId}?error=invalidPlatform`);

    }

    // Check if the status is valid
    if (!validStatuses.includes(status)) {

        return res.redirect(`/edit-game/${gameId}?error=invalidStatus`);

    }

    try {

        // Update the game belonging to the logged-in user
        const [result] = await db.promise().query(
            'UPDATE games SET title = ?, genre = ?, platform = ?, status = ? WHERE id = ? AND user_id = ?',
            [cleanTitle, cleanGenre, platform, status, gameId, userId]
        );

        // Check if a matching game was found
        if (result.affectedRows === 0) {

            return res.redirect('/dashboard?error=gameNotFound');

        }

        // Display a message in the server terminal
        console.log('Game updated successfully. Game ID:', gameId);

        // Return the user to the dashboard
        res.redirect('/dashboard?success=gameUpdated');

    } catch (error) {

        console.error(error);

        res.redirect('/dashboard?error=updateFailed');

    }

});



// ---------- DELETE GAME ENDPOINT ----------

app.post('/delete-game/:id', requireLogin, async (req, res) => {

    // Retrieve the game ID from the URL
    const gameId = Number(req.params.id);

    // Retrieve the logged-in user's ID
    const userId = req.session.userId;

    // Check if the game ID is valid
    if (!Number.isSafeInteger(gameId) || gameId <= 0) {

        return res.redirect('/dashboard?error=gameNotFound');

    }

    try {

        // Delete the game belonging to the logged-in user
        const [result] = await db.promise().query(
            'DELETE FROM games WHERE id = ? AND user_id = ?',
            [gameId, userId]
        );

        // Check if a matching game was found
        if (result.affectedRows === 0) {

            return res.redirect('/dashboard?error=gameNotFound');

        }

        // Display a message in the server terminal
        console.log('Game deleted successfully. Game ID:', gameId);

        // Return the user to the dashboard
        res.redirect('/dashboard?success=gameDeleted');

    } catch (error) {

        // Display the database error in the terminal
        console.error(error);

        // Display an error message
        res.redirect('/dashboard?error=deleteFailed');

    }

});


// ---------- PAGE NOT FOUND ----------

app.use((req, res) => {

    // Return JSON for unknown API endpoints
    if (req.path.startsWith('/api/')) {

        return res.status(404).json({

            error: 'API endpoint not found'

        });

    }


    // Display the custom 404 page
    res.status(404).sendFile(

        path.join(__dirname, 'public', '404.html')

    );

});


// ---------- START SERVER ----------

// Start the Express server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
