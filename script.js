
const loginModal = document.getElementById("loginModal");
const userInfoEl = document.getElementById("userInfo");

let currentUser = localStorage.getItem("mood_current_user") || null;

function getUsers() {
  return JSON.parse(localStorage.getItem("mood_users") || "{}");
}

function setUsers(u) {
  localStorage.setItem("mood_users", JSON.stringify(u));
}

function renderAuthPanel() {
    try {
      if (currentUser) {
        // hide login modal and show signed-in UI
        loginModal.classList.add("hidden");
  
        // Render user info + logout button
        userInfoEl.innerHTML = `
          <div class="user-box">
            <span class="user-icon">👤</span>
            <span class="user-text">Signed in as <b>${currentUser}</b></span>
          </div>
          <button id="logoutBtn" class="logout-btn">Logout</button>
        `;
  
        // Attach the click handler AFTER the element exists.
        const logoutBtn = document.getElementById("logoutBtn");
        if (logoutBtn) {
          // Remove any existing listener to avoid duplicates
          logoutBtn.onclick = null;
          logoutBtn.addEventListener("click", () => {
            logout();
          });
        } else {
          // Fallback: use event delegation on userInfoEl (handles duplicates too)
          userInfoEl.addEventListener("click", function delegationHandler(e) {
            if (e.target && (e.target.id === "logoutBtn" || e.target.classList.contains("logout-btn"))) {
              logout();
            }
          }, { once: true });
        }
      } else {
        // not logged in: clear top bar and show 
        userInfoEl.innerHTML = "";
        loginModal.classList.remove("hidden");
  
        // ensure login/register buttons are wired to modal inputs
        const loginBtn = document.getElementById("loginBtn");
        const registerBtn = document.getElementById("registerBtn");
        if (loginBtn) { loginBtn.onclick = login; }
        if (registerBtn) { registerBtn.onclick = register; }
      }
    } catch (err) {
      console.error("renderAuthPanel error:", err);
    }
  }
  

function login() {
  const u = document.getElementById("authUser").value.trim();
  const p = document.getElementById("authPass").value;
  const users = getUsers();

  if (users[u] && users[u].password === p) {
    currentUser = u;
    localStorage.setItem("mood_current_user", u);
    updateEverything();
  } else {
    alert("Invalid username or password");
  }
}

function register() {
  const u = document.getElementById("authUser").value.trim();
  const p = document.getElementById("authPass").value;
  const users = getUsers();

  if (!u || !p) return alert("Please fill all fields");
  if (users[u]) return alert("User already exists");

  users[u] = { password: p };
  setUsers(users);

  currentUser = u;
  localStorage.setItem("mood_current_user", u);
  updateEverything();
}

function logout() {
    try {
      currentUser = null;
      localStorage.removeItem("mood_current_user");
      // small UI hint (optional)
      // alert('Logged out');
      updateEverything();
      window.location.href = "index.html";
    } catch (err) {
      console.error("logout error:", err);
    }
  }
  

let selectedMood = null;

document.querySelectorAll(".mood").forEach(btn => {
  btn.onclick = () => {
    selectedMood = btn.dataset.mood;
    document.querySelectorAll(".mood").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  };
});

document.getElementById("saveBtn").onclick = () => {
  if (!currentUser) return alert("Login first");
  if (!selectedMood) return alert("Select a mood");

  const notes = document.getElementById("notes").value;
  const now = new Date();

  const entry = {
    user: currentUser,
    mood: selectedMood,
    notes,
    timestamp: now.toISOString(),
    loggedAt: now.toLocaleString()
  };

  const logs = JSON.parse(localStorage.getItem("moodLogs") || "[]");
  logs.push(entry);
  localStorage.setItem("moodLogs", JSON.stringify(logs));

  document.getElementById("notes").value = "";
  selectedMood = null;

  document.querySelectorAll(".mood").forEach(b => b.classList.remove("active"));
  updateEverything();
};


function displayLogs() {
  const logList = document.getElementById("logList");
  const logs = JSON.parse(localStorage.getItem("moodLogs") || "[]")
    .filter(l => l.user === currentUser);

  logList.innerHTML = "";

  if (!currentUser) return;
  if (logs.length === 0) {
    logList.innerHTML = "<li>No logs yet</li>";
    return;
  }

  logs.forEach(entry => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${entry.mood}</strong>
      <p>${entry.notes || "(No notes)"}</p>
      <span class="meta">${entry.loggedAt}</span>
    `;
    logList.appendChild(li);
  });
}


let moodChart;

function updateChart() {
  if (!currentUser) return;

  const logs = JSON.parse(localStorage.getItem("moodLogs") || "[]")
    .filter(l => l.user === currentUser);

  const counts = { Happy: 0, Calm: 0, Stressed: 0, Sad: 0, Angry: 0 };
  logs.forEach(e => counts[e.mood]++);

  const ctx = document.getElementById("moodChart");

  if (moodChart) moodChart.destroy();

  moodChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: Object.keys(counts),
      datasets: [{
        label: "Mood Frequency",
        data: Object.values(counts),
        backgroundColor: ["#f7b731", "#45aaf2", "#fc5c65", "#778ca3", "#eb3b5a"]
      }]
    }
  });
}


function updateWeeklySummary() {
  if (!currentUser) return;

  const logs = JSON.parse(localStorage.getItem("moodLogs") || "[]")
    .filter(l => l.user === currentUser);

  const oneWeek = Date.now() - 604800000;
  const recent = logs.filter(l => new Date(l.timestamp).getTime() >= oneWeek);

  document.getElementById("weeklySummary").innerHTML =
    recent.length
      ? `You logged moods ${recent.length} times`
      : `No entries this week`;
}

function updateMonthlySummary() {
  if (!currentUser) return;
  const month = new Date().getMonth();

  const logs = JSON.parse(localStorage.getItem("moodLogs") || "[]")
    .filter(l => l.user === currentUser && new Date(l.timestamp).getMonth() === month);

  document.getElementById("monthlySummary").innerHTML =
    logs.length
      ? `Total logs this month: <b>${logs.length}</b>`
      : `No entries this month`;
}


document.getElementById("downloadCSV").onclick = () => {
  if (!currentUser) return;
  const logs = JSON.parse(localStorage.getItem("moodLogs") || "[]")
    .filter(l => l.user === currentUser);

  const header = ["username", "mood", "notes", "timestamp", "loggedAt"];
  const rows = logs.map(r => header.map(h => `"${r[h] || ""}"`).join(","));
  const csv = [header.join(","), ...rows].join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `mood-${currentUser}.csv`;
  a.click();
};

document.getElementById("downloadJSON").onclick = () => {
  if (!currentUser) return;
  const logs = JSON.stringify(
    JSON.parse(localStorage.getItem("moodLogs") || "[]")
      .filter(l => l.user === currentUser),
    null,
    2
  );

  const blob = new Blob([logs], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `mood-${currentUser}.json`;
  a.click();
};

document.getElementById("clearAll").onclick = () => {
  if (!currentUser) return;
  let logs = JSON.parse(localStorage.getItem("moodLogs") || "[]");
  logs = logs.filter(l => l.user !== currentUser);
  localStorage.setItem("moodLogs", JSON.stringify(logs));
  updateEverything();
};


function updateEverything() {
  renderAuthPanel();
  displayLogs();
  updateChart();
  updateWeeklySummary();
  updateMonthlySummary();
}

updateEverything();
