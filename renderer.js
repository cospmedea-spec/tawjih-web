
const address = document.getElementById("address");
const homeSearch = document.getElementById("homeSearch");
const homePage = document.getElementById("homePage");
const status = document.getElementById("connectionStatus");

const browser = window.tawjihBrowser;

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

async function navigate(value) {
  const target = normalizeAddress(value);
  if (!target) return;

  address.value = target;
  status.textContent = "● LOADING...";
  status.style.color = "#e3c987";

  try {
    await browser.navigate(target);
  } catch (error) {
    status.textContent = "● LOAD ERROR";
    status.style.color = "#ff7777";
    console.error("Navigation failed:", error);
  }
}

async function showHome() {
  try {
    await browser.home();
    address.value = "";
    homePage.style.display = "flex";
    updateConnection();
  } catch (error) {
    console.error("Home error:", error);
  }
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
  browser.back();
});

document.getElementById("forward").addEventListener("click", () => {
  browser.forward();
});

document.getElementById("reload").addEventListener("click", () => {
  browser.reload();
});

document.getElementById("home").addEventListener("click", showHome);

document.getElementById("newTab").addEventListener("click", showHome);

document.querySelectorAll("[data-url]").forEach(button => {
  button.addEventListener("click", () => {
    navigate(button.dataset.url);
  });
});

browser.onNavigation(url => {
  address.value = url;
  homePage.style.display = "none";
  status.textContent = "● PAGE LOADED";
  status.style.color = "#77c99b";
});

browser.onError(error => {
  status.textContent = "● CONNECTION ERROR";
  status.style.color = "#ff7777";
  console.error("Browser error:", error);
});

window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);

updateConnection();

// TAWJIH AI - Sidebar Controls

const aiSidebar = document.getElementById("aiSidebar");
const aiInput = document.getElementById("aiInput");
const aiMessages = document.getElementById("aiMessages");
const aiWelcome = document.getElementById("aiWelcome");

document.getElementById("openAI").addEventListener("click", () => {
  aiSidebar.classList.add("open");
  aiInput.focus();
});

document.getElementById("closeAI").addEventListener("click", () => {
  aiSidebar.classList.remove("open");
});

function addAIMessage(message, type) {
  const bubble = document.createElement("div");
  bubble.className = "ai-message " + type;
  bubble.textContent = message;
  aiMessages.appendChild(bubble);
  aiMessages.scrollTop = aiMessages.scrollHeight;
}

function sendAIMessage() {
  const question = aiInput.value.trim();

  if (!question) return;

  aiWelcome.style.display = "none";

  addAIMessage(question, "user");
  aiInput.value = "";

  addAIMessage(
    "واجهة TAWJIH AI جاهزة. يجري تجهيز الاتصال بمحرك الذكاء الاصطناعي. لم يتم ربط خدمة الإجابة بعد.",
    "assistant"
  );
}

document.getElementById("aiSend").addEventListener("click", sendAIMessage);

aiInput.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
   
function sendAIMessage() {
  const question = aiInput.value.trim();

  if (!question) return;

  aiWelcome.style.display = "none";

  addAIMessage(question, "user");
  aiInput.value = "";

  addAIMessage(
    "لم يتم ربط محرك الذكاء الاصطناعي بعد. سيتم تفعيل الإجابات الحقيقية بعد إعداد الاتصال الآمن.",
    "assistant"
  );
}

  }
});

document.querySelectorAll(".ai-suggestions button").forEach(button => {
  button.addEventListener("click", () => {
    aiInput.value = button.dataset.prompt;
    sendAIMessage();
  });
});
