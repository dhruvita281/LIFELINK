LifeLink - Dark / Light Theme

How to use:
1. Run npm install (if dependencies are not installed).
2. Run npm run dev.
3. Use the Dark mode / Light mode button in the top navigation. On mobile, open the menu to find the theme option.

The selected theme is saved in localStorage under the key lifelink_theme and is restored on the next visit. Theme colors are defined with CSS variables in src/styles/global.css.


NEW FEATURE: WEBSITE LANGUAGE SELECTOR
- A language selector is available in the desktop navigation and mobile menu.
- It offers English and the 22 languages listed in the Eighth Schedule of the Indian Constitution.
- Page text is translated using Google's free Website Translator widget, so an internet connection is required.
- Translation availability and quality depend on Google's current language support. Some scheduled languages may not be available in the widget even though they appear in the selector.
- The selected language is saved in localStorage and restored when the page loads.
