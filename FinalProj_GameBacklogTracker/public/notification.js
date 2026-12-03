
// ---------- ERROR MESSAGES ----------

const errorMessages = {

    invalidCredentials:
        'Invalid username or password. Please try again.',

    missingFields:
        'Please fill in all required fields.',

    invalidRegistration:
        'Please enter a valid username and email address.',

    passwordMismatch:
        'Passwords do not match.',

    passwordTooShort:
        'Password must contain at least 8 characters.',

    passwordTooLong:
        'Password is too long.',

    duplicateAccount:
        'Username or email already exists.',

    registrationFailed:
        'Registration failed. Please try again.',

    loginFailed:
        'Login failed. Please try again.',

    invalidGame:
        'Invalid game information. Please try again.',

    gameTooLong:
        'Game title or genre is too long.',

    invalidPlatform:
        'Please select a valid platform.',

    invalidStatus:
        'Please select a valid game status.',

    gameNotFound:
        'Game not found.',

    addFailed:
        'Failed to add game. Please try again.',

    updateFailed:
        'Failed to update game. Please try again.',

    deleteFailed:
        'Failed to delete game. Please try again.',

    logoutFailed:
        'Failed to log out. Please try again.',

    serverError:
        'Something went wrong. Please try again.'

};


// ---------- SUCCESS MESSAGES ----------

const successMessages = {

    registered:
        'Account created successfully! You can now log in.',

    gameAdded:
        'Game added successfully!',

    gameUpdated:
        'Game updated successfully!',

    gameDeleted:
        'Game deleted successfully!',

    loggedOut:
        'You have logged out successfully.'

};


// ---------- DISPLAY NOTIFICATION ----------

function showNotification(message, type) {

    const notification =
        document.getElementById('notification');

    const notificationMessage =
        document.getElementById('notificationMessage');


    // Stop if the page does not contain a notification
    if (!notification || !notificationMessage) {

        return;

    }


    // Common notification styling
    notification.className =
        'flex items-start justify-between gap-3 border rounded-lg p-4 mb-6 text-sm';


    // Apply error or success colors
    if (type === 'error') {

        notification.className +=
            ' bg-red-50 border-red-200 text-red-700 dark:bg-red-950 dark:border-red-800 dark:text-red-300';

    } else {

        notification.className +=
            ' bg-green-50 border-green-200 text-green-800 dark:bg-green-950 dark:border-green-800 dark:text-green-300';

    }


    // Display the notification message
    notificationMessage.textContent = message;

}


// ---------- READ URL PARAMETERS ----------

function loadNotification() {

    const params = new URLSearchParams(window.location.search);

    const error = params.get('error');

    const success = params.get('success');


    // Check for a recognized error notification
    if (error && Object.hasOwn(errorMessages, error)) {

        showNotification(errorMessages[error], 'error');

    }

    // Otherwise, check for a recognized success notification
    else if (success && Object.hasOwn(successMessages, success)) {

        showNotification(successMessages[success], 'success');

    }


    // Remove notification parameters from the URL
    params.delete('error');

    params.delete('success');

    const remainingParams = params.toString();

    const cleanURL =
        window.location.pathname +
        (remainingParams ? '?' + remainingParams : '') +
        window.location.hash;

    window.history.replaceState(null, '', cleanURL);

}


// ---------- INITIALIZE NOTIFICATIONS ----------

document.addEventListener('DOMContentLoaded', () => {

    loadNotification();

    const closeButton =
        document.getElementById('closeNotification');

    const notification =
        document.getElementById('notification');


    // Allow the user to dismiss the notification
    if (closeButton && notification) {

        closeButton.addEventListener('click', () => {

            notification.classList.add('hidden');

        });

    }

});
