import { createRoot } from "react-dom/client";
import axios from "axios";
import { Provider } from "react-redux";

import "./index.css";
import App from "./App.jsx";
import store from "./redux/store";

/**
 * The API authenticates with httpOnly cookies on a different origin, so every
 * request must carry credentials. Setting it once here removes the class of
 * bug where an individual call forgot `withCredentials` and silently 401'd.
 */
axios.defaults.withCredentials = true;

// Fail fast rather than leaving a request hanging indefinitely.
axios.defaults.timeout = 30000;

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>,
);
