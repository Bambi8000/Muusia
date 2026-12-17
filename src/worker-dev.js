// In Vite dev, App.jsx pulls in @react-refresh even in a module worker.
// Its runtime installs a callback on window during module initialization.
// Give it an isolated host, removed as soon as the imports have loaded.
if (import.meta.env.DEV && typeof WorkerGlobalScope !== "undefined") self.window = new EventTarget();
