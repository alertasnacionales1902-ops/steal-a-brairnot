// Polyfill/guard to ensure window.fetch is writable and has a setter
// Prevents: "Uncaught TypeError: Cannot set property fetch of #<Window> which has only a getter"
if (typeof window !== 'undefined') {
  try {
    const origFetch = window.fetch;
    let currentFetch = function (...args: Parameters<typeof window.fetch>) {
      const fn = origFetch || window.fetch;
      return fn.apply(window, args);
    };

    if (typeof Window !== 'undefined' && Window.prototype) {
      try {
        const protoDesc = Object.getOwnPropertyDescriptor(Window.prototype, 'fetch');
        if (!protoDesc || protoDesc.configurable) {
          Object.defineProperty(Window.prototype, 'fetch', {
            configurable: true,
            enumerable: true,
            get() {
              return currentFetch;
            },
            set(val) {
              currentFetch = val;
            },
          });
        }
      } catch {
        // Ignore prototype definition error
      }
    }

    try {
      const winDesc = Object.getOwnPropertyDescriptor(window, 'fetch');
      if (!winDesc || winDesc.configurable) {
        Object.defineProperty(window, 'fetch', {
          configurable: true,
          enumerable: true,
          get() {
            return currentFetch;
          },
          set(val) {
            currentFetch = val;
          },
        });
      }
    } catch {
      // Ignore window definition error
    }
  } catch {
    // Ignore if non-configurable or running in non-standard context
  }
}
export {};
