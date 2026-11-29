
const address = document.getElementById("address");
const homeSearch = document.getElementById("homeSearch");
const browserView = document.getElementById("browserView");
const homePage = document.getElementById("homePage");
const status = document.getElementById("connectionStatus");

let currentURL = "";
let pageLoaded = false;

function updateConnection() {
  const online = navigator.onLine;
  status.textContent = online ? "● ONLINE" : "● OFFLINE READY";
  status.style.color = online ? "#77c99b" : "#e3c987";
}

function normalizeAddress(value) {
  value = value.trim();

  if (!value) return null;

  if (/^(https?:\/\/|file:\/\/)/i.test(value)) {
    return value;
  }

  if (/^localhost(:\d+)?(\/.*)?$/i.test(value)) {
    return "http://" + value;
  }

  if (/^[\w-]+(\.[\w-]+)+([/:?#].*)?$/i.test(value)) {
    return "https://" + value;
  }

  return "https://www.google.com/search?q=" +
    encodeURIComponent(value);
}

function navigate(value) {
  const target = normalizeAddress(value);

  if (!target) return;

  currentURL = target;
  address.value = target;

  homePage.style.display = "none";
  browserView.style.display = "block";

  try {
    browserView.loadURL(target);
  } catch (error) {
    console.error("Navigation error:", error);
  }
}

function showHome() {
  currentURL = "";
  address.value = "";
  browserView.style.display = "none";
  homePage.style.display = "flex";
  pageLoaded = false;
}

document.getElementById("go").addEventListener("click", () => {
  navigate(address.value);
});

document.getElementById("homeGo").addEventListener("click", () => {
  navigate(homeSearch.value);
});

address.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    navigate(address.value);
  }
});

homeSearch.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    navigate(homeSearch.value);
  }
});

document.getElementById("back").addEventListener("click", () => {
  if (pageLoaded && browserView.canGoBack()) {
    browserView.goBack();
  }
});

document.getElementById("forward").addEventListener("click", () => {
  if (pageLoaded && browserView.canGoForward()) {
    browserView.goForward();
  }
});

document.getElementById("reload").addEventListener("click", () => {
  if (pageLoaded) {
    browserView.reload();
  } else {
    showHome();
  }
});

document.getElementById("home").addEventListener("click", showHome);

document.getElementById("newTab").addEventListener("click", () => {
  showHome();
  homeSearch.focus();
});

document.querySelectorAll("[data-url]").forEach(button => {
  button.addEventListener("click", () => {
    navigate(button.dataset.url);
  });
});

browserView.addEventListener("dom-ready", () => {
  pageLoaded = true;

  try {
    address.value = browserView.getURL();
    currentURL = browserView.getURL();
  } catch (error) {
    console.error(error);
  }
});

browserView.addEventListener("did-navigate", event => {
  address.value = event.url;
  currentURL = event.url;
});

browserView.addEventListener("did-navigate-in-page", event => {
  address.value = event.url;
  currentURL = event.url;
});

browserView.addEventListener("did-fail-load", event => {
  if (event.errorCode !== -3) {
    console.warn("Page could not load:", event.errorDescription);
  }
});

window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);

updateConnection();
