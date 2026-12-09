# Language Selection – LifeLink

## Overview
The Language Selection feature allows users to change the language of the LifeLink application using the Navbar language selector.

## Features
- Language dropdown in desktop Navbar.
- Language selector in mobile Navbar.
- Supports multiple languages, including Indian regional languages.
- Uses Google Translate integration.
- Saves the selected language in localStorage.
- Restores the selected language after refreshing the page.
- Allows users to switch back to English.

## Technologies Used
- React
- JavaScript
- CSS
- React useState Hook
- Google Translate
- Browser localStorage

## Files
- src/components/Navbar.jsx
- src/App.jsx

## Testing
Manual testing covers:
1. Opening the language dropdown.
2. Selecting Hindi.
3. Checking page translation.
4. Refreshing and checking language persistence.
5. Switching back to English.
6. Testing another regional language.

## Note
Translation depends on the Google Translate service and internet availability.