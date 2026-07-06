// Suppress Amplitude cookie errors BEFORE any modules load
// Must use synchronous code here - imports are hoisted above this
(function() {
  const originalConsoleError = console.error;
  console.error = function(...args) {
    const msg = args[0];
    if (typeof msg === 'string' && msg.includes('Amplitude Logger') && msg.includes('cookie')) {
      return;
    }
    return originalConsoleError.apply(console, args);
  };
})();

// Now load the app using require (not hoisted like import)
const { registerRootComponent } = require('expo');
const App = require('./App').default;

registerRootComponent(App);
