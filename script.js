let assetsData = [
  {
    code: "PROJ-01",
    name: "Classroom Projector 01",
    cat: "Electronics / Display",
    loc: "Room 302, Block A",
    cond: "Good",
    status: "Issue Reported",
    nextService: "15 Aug, 2026",
    dot: "dot-yellow",
  },
  {
    code: "GEN-04",
    name: "Backup Diesel Generator",
    cat: "Heavy Machinery",
    loc: "Basement Power Room",
    cond: "New",
    status: "Operational",
    nextService: "01 Oct, 2026",
    dot: "dot-green",
  },
  {
    code: "AC-102",
    name: "Split AC Unit 1.5 Ton",
    cat: "HVAC Systems",
    loc: "Lab 4, Science Wing",
    cond: "Damaged",
    status: "Out of Service",
    nextService: "Immediate",
    dot: "dot-red",
  },
  {
    code: "SVR-09",
    name: "Main Database Rack Server",
    cat: "IT Infrastructure",
    loc: "Central Server Room",
    cond: "Good",
    status: "Operational",
    nextService: "12 Nov, 2026",
    dot: "dot-green",
  },
];

document.addEventListener("DOMContentLoaded", () => {
  renderTable(assetsData);

  document.getElementById("searchInput").addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = assetsData.filter(
      (item) =>
        item.code.toLowerCase().includes(term) ||
        item.name.toLowerCase().includes(term) ||
        item.loc.toLowerCase().includes(term),
    );
    renderTable(filtered);
  });

  document.getElementById("statusFilter").addEventListener("change", (e) => {
    const val = e.target.value;
    if (val === "ALL") renderTable(assetsData);
    else renderTable(assetsData.filter((item) => item.status === val));
  });
});

// Mobile Drawer Controls
function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  sidebar.classList.toggle("open");
  backdrop.classList.toggle("open");
}

function closeSidebarOnMobile() {
  if (window.innerWidth <= 1024) {
    toggleSidebar();
  }
}

function renderTable(data) {
  const tbody = document.getElementById("assetTableBody");
  tbody.innerHTML = "";

  data.forEach((asset) => {
    const tr = document.createElement("tr");
    // renderTable function ke andar ye line update karein:
    tr.innerHTML = `
    <td><span class="code-pill">${asset.code}</span></td>
    <td><strong>${asset.name}</strong><br><small>${asset.cat}</small></td>
    <td>${asset.loc}</td>
    <td>${asset.cond}</td>
    <td><span class="status-dot ${asset.dot}">${asset.status}</span></td>
    <td>${asset.nextService}</td>
    <td style="text-align: right; white-space: nowrap;">
        <button class="btn-icon" onclick="prepareQR('${asset.code}')"><i class="fa-solid fa-qrcode"></i></button>
        <button class="btn-icon" onclick="scrollToAI()"><i class="fa-solid fa-wand-magic-sparkles"></i></button>
        <button class="btn-icon" style="color: #ef4444;" onclick="deleteAsset('${asset.code}')"><i class="fa-solid fa-trash"></i></button>
    </td>
`;
    tbody.appendChild(tr);
  });
  updateDashboardMetrics();
}

document.addEventListener("DOMContentLoaded", () => {
  // --- Agar local storage mein data hai to wahi use karo, warna default array ---
  const savedData = localStorage.getItem("assetsDB");
  if (savedData) {
    assetsData = JSON.parse(savedData);
  }

  renderTable(assetsData);
  // Baaki logic yahi rahega...
  updateDashboardMetrics();
});
function openModal(id) {
  document.getElementById(id).style.display = "flex";
}
function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

function addNewAsset() {
  const code = document.getElementById("newCode").value;
  const name = document.getElementById("newName").value;
  const cat = document.getElementById("newCat").value;
  const loc = document.getElementById("newLoc").value;

  assetsData.unshift({
    code: code,
    name: name,
    cat: cat,
    loc: loc,
    cond: "New",
    status: "Operational",
    nextService: "1 Year From Now",
    dot: "dot-green",
  });
  localStorage.setItem("assetsDB", JSON.stringify(assetsData));
  renderTable(assetsData);
  closeModal("registerModal");
  showToast(`Asset [${code}] Registered!`);
  document.getElementById("newCode").value = "";
  document.getElementById("newName").value = "";
  document.getElementById("newCat").value = "";
  document.getElementById("newLoc").value = "";
  updateDashboardMetrics();
}

function triggerAITriage() {
  const btn = document.getElementById("aiTriggerBtn");
  const loader = document.getElementById("aiLoading");
  const content = document.getElementById("aiForm");
  const rawText = document.getElementById("rawComplaint").value.toLowerCase();

  if (!rawText.trim()) {
    alert("Please enter a natural language complaint first.");
    return;
  }

  btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Analyzing with Gemini Pro...`;
  btn.disabled = true;
  content.classList.add("state-hidden");
  loader.classList.remove("state-hidden");

  setTimeout(() => {
    // --- Smart Keyword Matching ---
    let aiResult = {
      title: "General Maintenance Request",
      category: "General / Other",
      priority: "Medium",
    };

    if (
      rawText.includes("flicker") ||
      rawText.includes("screen") ||
      rawText.includes("display")
    ) {
      aiResult = {
        title: "Display Signal Instability & Flickering",
        category: "Hardware / Display",
        priority: "High (Disruption)",
      };
    } else if (
      rawText.includes("heat") ||
      rawText.includes("hot") ||
      rawText.includes("fan")
    ) {
      aiResult = {
        title: "Thermal Overheating & Vent Obstruction",
        category: "Hardware / Thermal",
        priority: "Critical (Hazard)",
      };
    } else if (
      rawText.includes("sound") ||
      rawText.includes("noise") ||
      rawText.includes("audio")
    ) {
      aiResult = {
        title: "Audio Output Failure",
        category: "Electronics / Audio",
        priority: "Low",
      };
    }

    // --- Apply Dynamic Results ---
    document.getElementById("aiTitle").value = aiResult.title;
    document.getElementById("aiCategory").value = aiResult.category;
    document.getElementById("aiPriority").value = aiResult.priority;

    loader.classList.add("state-hidden");
    content.classList.remove("state-hidden");
    btn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Re-Run GenAI Triage`;
    btn.disabled = false;

    showToast("AI Triage Complete!");
    updateDashboardMetrics();
  }, 1500);
}
function confirmTriage() {
  // AI dwara generate kiye gaye Title ko capture karein
  const activeTitle = document.getElementById("aiTitle").value;
  const proj = assetsData.find((a) => a.code === "PROJ-01");

  if (proj) {
    proj.status = "Out of Service";
    proj.dot = "dot-red";
    proj.name = activeTitle; // Table mein naya title show hoga

    localStorage.setItem("assetsDB", JSON.stringify(assetsData));
    renderTable(assetsData); // UI Update
    updateDashboardMetrics();
    showToast(`Dispatch Assigned: ${activeTitle}`);
  }
}

function scrollToAI() {
  document.getElementById("aiSection").scrollIntoView({ behavior: "smooth" });
}

function showToast(message) {
  const toast = document.getElementById("toast");
  document.getElementById("toastMsg").innerText = message;
  toast.classList.remove("state-hidden");
  setTimeout(() => toast.classList.add("state-hidden"), 3500);
}

function deleteAsset(code) {
  if (confirm(`Are you sure you want to delete asset ${code}?`)) {
    // 1. Data array se remove karo
    assetsData = assetsData.filter((asset) => asset.code !== code);

    // 2. LocalStorage ko refresh karo
    localStorage.setItem("assetsDB", JSON.stringify(assetsData));

    // 3. UI update karo
    renderTable(assetsData);
    showToast(`Asset [${code}] deleted successfully!`);
  }
}

function updateDashboardMetrics() {
  // 1. Total Assets
  document.querySelector(".metric-card:nth-child(1) .metric-val").innerHTML =
    `${assetsData.length} <small>Total Assets</small>`;

  // 2. Operational Health (%)
  const operational = assetsData.filter(
    (a) => a.status === "Operational",
  ).length;
  const health =
    assetsData.length > 0
      ? Math.round((operational / assetsData.length) * 100)
      : 0;
  document.querySelector(".metric-card:nth-child(2) .metric-val").innerHTML =
    `${health}% <small class="text-green">● Optimal</small>`;

  // 3. Active Issues (Triage)
  const issues = assetsData.filter((a) => a.status === "Issue Reported").length;
  document.querySelector(".metric-card:nth-child(3) .metric-val").innerHTML =
    `${issues} <small class="text-yellow">Pending Review</small>`;

  // 4. Out of Service
  const oos = assetsData.filter((a) => a.status === "Out of Service").length;
  document.querySelector(".metric-card:nth-child(4) .metric-val").innerHTML =
    `${oos} <small class="text-red">Action Needed</small>`;
}
