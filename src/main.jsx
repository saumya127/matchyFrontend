import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import App from "./App.jsx";
import { store } from "./store/index.js";
import "./styles.css";
import { Toaster } from "react-hot-toast";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 5000,
          style: { borderRadius: 2, border: "1px solid var(--foreground)", background: "var(--card)", color: "var(--foreground)", fontFamily: "var(--font-sans)", fontSize: 14 },
        }}
      />
    </Provider>
  </StrictMode>,
);
