# Install and use Temple Duo Run offline

The production build includes a web app manifest, install icons, and a service worker that caches the game shell and its compiled JavaScript and CSS. Optional model and audio files are not precached, so those enhancements may be unavailable offline.

1. Run `npm run build` and serve the `dist` directory over HTTPS or from `localhost`. Service workers do not work from a `file://` URL.
2. Open the game once while online and allow the service worker to install.
3. Use the browser's Install app or Add to Home Screen command.
4. After the shell has been cached, reopen or refresh the app offline to play with the procedural asset fallbacks.
