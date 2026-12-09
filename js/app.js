// EARTHWORM - Beginner Frontend-Only JavaScript (No Backend Required)

// ==================== 1. SAMPLE DATA (ARRAYS) ====================
const marketPrices = [
  { crop: "Tomato (Hybrid)", market: "Coimbatore Uzhavar Sandhai", district: "Coimbatore", min: 22, max: 30, modal: 28.5 },
  { crop: "Small Onion (Shallot)", market: "Pollachi APMC", district: "Coimbatore", min: 38, max: 48, modal: 44.0 },
  { crop: "Red Banana", market: "Madurai Central Market", district: "Madurai", min: 45, max: 58, modal: 52.5 },
  { crop: "Potato", market: "Mettupalayam Mandi", district: "Coimbatore", min: 24, max: 32, modal: 28.0 },
  { crop: "Turmeric Finger", market: "Erode Turmeric Market", district: "Erode", min: 110, max: 135, modal: 122.0 },
  { crop: "Brinjal", market: "Salem APMC", district: "Salem", min: 18, max: 26, modal: 22.0 }
];

let harvestLots = [
  {
    lotId: "#LOT-TN-902",
    farmerId: "EW-TN-8842",
    crop: "Tomato",
    qty: 2000,
    grade: "Grade A",
    pricePerKg: 28.5,
    district: "Coimbatore",
    status: "Available"
  },
  {
    lotId: "#LOT-TN-905",
    farmerId: "EW-TN-4120",
    crop: "Small Onion",
    qty: 1200,
    grade: "Grade A+",
    pricePerKg: 44.0,
    district: "Pollachi",
    status: "Available"
  }
];

let farmerComplaints = [
  {
    id: "#CMP-2026-4820",
    category: "Delayed Payment (> 24 Hours)",
    ref: "#LOT-TN-8842",
    desc: "Payment settlement pending beyond 24-hr trade window for 2,000 kg Tomato lot.",
    stage: 1 // 0 = Submitted, 1 = Under Review, 2 = Resolved
  }
];

let buyerComplaints = [
  {
    id: "#CMP-BUY-2026-902",
    category: "Quality Grading / Moisture Mismatch",
    ref: "#LOT-TN-902",
    desc: "Delivered tomato lot moisture is slightly higher than pre-transit scan.",
    stage: 1
  }
];

const transportStages = [
  { name: "Assigned", icon: "📋", pickupEta: "15 mins", pickupSub: "5.0 km away", deliveryEta: "Est. ~50 mins" },
  { name: "Reaching Farm", icon: "🚜", pickupEta: "12 mins", pickupSub: "4.2 km away", deliveryEta: "Est. ~45 mins" },
  { name: "Pickup Done", icon: "📦", pickupEta: "✓ Loaded", pickupSub: "Weighed at farmgate", deliveryEta: "28 mins" },
  { name: "In Transit", icon: "🚚", pickupEta: "✓ Loaded", pickupSub: "Dispatched from farm", deliveryEta: "18 mins" },
  { name: "Delivered", icon: "🏁", pickupEta: "✓ Loaded", pickupSub: "Completed", deliveryEta: "✓ Arrived at Mandi" }
];

let currentTransportStage = 1;
let currentUser = { loggedIn: false, role: "guest", name: "Guest" };

// ==================== 2. NAVIGATION & AUTH ====================
function showSection(sectionName) {
  // Hide all sections first
  const allSections = document.querySelectorAll(".app-section");
  allSections.forEach(sec => sec.classList.add("d-none"));

  // Handle "home" click depending on login state
  if (sectionName === "home") {
    if (!currentUser.loggedIn) {
      sectionName = "auth";
    } else {
      sectionName = currentUser.role === "buyer" ? "buyer-lots" : "dashboard";
    }
  }

  // Show the selected section
  const target = document.getElementById("section-" + sectionName);
  if (target) {
    target.classList.remove("d-none");
  }

  // Update active class on navbar links
  document.querySelectorAll(".navbar-nav .nav-link").forEach(link => {
    link.classList.remove("active");
    if (link.getAttribute("onclick") && link.getAttribute("onclick").includes("'" + sectionName + "'")) {
      link.classList.add("active");
    }
  });
}

function toggleAuthMode(mode) {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const loginBtn = document.getElementById("tab-login-btn");
  const regBtn = document.getElementById("tab-register-btn");

  if (mode === "login") {
    loginForm.classList.remove("d-none");
    registerForm.classList.add("d-none");
    loginBtn.classList.add("active");
    regBtn.classList.remove("active");
  } else {
    loginForm.classList.add("d-none");
    registerForm.classList.remove("d-none");
    loginBtn.classList.remove("active");
    regBtn.classList.add("active");
  }
}

function handleLogin(event) {
  event.preventDefault();
  const role = document.getElementById("loginRole").value;
  const userInput = document.getElementById("loginUser").value.trim();

  currentUser = {
    loggedIn: true,
    role: role,
    name: role === "farmer" ? "Ramasamy K" : "Reliance Fresh Buyer",
    id: userInput || "EW-TN-8842"
  };

  setupNavbarForRole();
  if (role === "buyer") {
    renderBuyerLots();
    renderComplaints("buyer");
    showSection("buyer-lots");
  } else {
    document.getElementById("dashFarmerName").innerText = currentUser.name;
    document.getElementById("dashFarmerId").innerText = currentUser.id;
    renderComplaints("farmer");
    showSection("dashboard");
  }
}

function handleRegister(event) {
  event.preventDefault();
  const role = document.getElementById("regRole").value;
  const name = document.getElementById("regName").value.trim();
  const district = document.getElementById("regDistrict").value;

  const newId = (role === "farmer" ? "EW-TN-" : "BUY-TN-") + Math.floor(1000 + Math.random() * 9000);

  currentUser = {
    loggedIn: true,
    role: role,
    name: name,
    id: newId,
    district: district
  };

  alert("Registration Successful! Your Demo ID is: " + newId);
  setupNavbarForRole();

  if (role === "buyer") {
    renderBuyerLots();
    renderComplaints("buyer");
    showSection("buyer-lots");
  } else {
    document.getElementById("dashFarmerName").innerText = name;
    document.getElementById("dashFarmerId").innerText = newId;
    document.getElementById("dashDistrict").innerText = district;
    renderComplaints("farmer");
    showSection("dashboard");
  }
}

function setupNavbarForRole() {
  const farmerNav = document.getElementById("farmerNavLinks");
  const buyerNav = document.getElementById("buyerNavLinks");
  const badge = document.getElementById("userRoleBadge");
  const logoutBtn = document.getElementById("logoutBtn");

  badge.classList.remove("d-none");
  logoutBtn.classList.remove("d-none");

  if (currentUser.role === "buyer") {
    farmerNav.classList.add("d-none");
    buyerNav.classList.remove("d-none");
    badge.innerText = "🏢 Buyer Mode";
  } else {
    buyerNav.classList.add("d-none");
    farmerNav.classList.remove("d-none");
    badge.innerText = "👨‍🌾 Farmer Mode";
  }
}

function logoutUser() {
  currentUser = { loggedIn: false, role: "guest", name: "Guest" };
  document.getElementById("farmerNavLinks").classList.add("d-none");
  document.getElementById("buyerNavLinks").classList.add("d-none");
  document.getElementById("userRoleBadge").classList.add("d-none");
  document.getElementById("logoutBtn").classList.add("d-none");
  showSection("auth");
}

// ==================== 3. MANDI MARKET TABLE ====================
function renderMarketTable(data) {
  const tbody = document.getElementById("marketTableBody");
  if (!tbody) return;

  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No matching crops found.</td></tr>';
    return;
  }

  tbody.innerHTML = data.map(item => `
    <tr>
      <td class="fw-bold">${item.crop}</td>
      <td>${item.market}</td>
      <td><span class="badge bg-light text-dark border">${item.district}</span></td>
      <td>₹${item.min}</td>
      <td>₹${item.max}</td>
      <td class="fw-bold text-success">₹${item.modal.toFixed(2)} / kg</td>
    </tr>
  `).join("");
}

function filterMarketTable() {
  const search = document.getElementById("marketSearchInput").value.toLowerCase();
  const district = document.getElementById("marketDistrictFilter").value;

  const filtered = marketPrices.filter(item => {
    const matchesSearch = item.crop.toLowerCase().includes(search) || item.market.toLowerCase().includes(search);
    const matchesDistrict = district === "ALL" || item.district === district;
    return matchesSearch && matchesDistrict;
  });

  renderMarketTable(filtered);
}

// ==================== 4. CROP BUDGET CALCULATOR ====================
const cropDefaults = {
  tomato: { yieldPerAcre: 8000, costPerAcre: 55000 },
  onion: { yieldPerAcre: 6000, costPerAcre: 48000 },
  banana: { yieldPerAcre: 12000, costPerAcre: 75000 },
  paddy: { yieldPerAcre: 2400, costPerAcre: 28000 }
};

function calculateBudget() {
  const crop = document.getElementById("calcCrop").value;
  const acres = parseFloat(document.getElementById("calcAcres").value) || 0;
  const price = parseFloat(document.getElementById("calcPrice").value) || 0;

  const info = cropDefaults[crop] || cropDefaults.tomato;
  const totalYield = Math.round(acres * info.yieldPerAcre);
  const totalCost = Math.round(acres * info.costPerAcre);
  const grossRevenue = Math.round(totalYield * price);
  const netProfit = grossRevenue - totalCost;

  document.getElementById("resYield").innerText = totalYield.toLocaleString("en-IN") + " kg";
  document.getElementById("resCost").innerText = "₹" + totalCost.toLocaleString("en-IN");
  document.getElementById("resProfit").innerText = "₹" + netProfit.toLocaleString("en-IN");
  document.getElementById("resRevenue").innerText = "₹" + grossRevenue.toLocaleString("en-IN");

  const costPct = grossRevenue > 0 ? Math.min(100, Math.round((totalCost / grossRevenue) * 100)) : 50;
  const profitPct = Math.max(0, 100 - costPct);

  document.getElementById("costProgressBar").style.width = costPct + "%";
  document.getElementById("costProgressBar").innerText = "Cost " + costPct + "%";
  document.getElementById("profitProgressBar").style.width = profitPct + "%";
  document.getElementById("profitProgressBar").innerText = "Profit " + profitPct + "%";
}

// ==================== 5. QUALITY SCANNER DEMO ====================
function previewScanImage(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    document.getElementById("scanPreviewImg").src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function runQualityScan() {
  const crop = document.getElementById("scanCrop").value;
  const qty = parseInt(document.getElementById("scanQty").value, 10) || 1000;
  const score = Math.floor(88 + Math.random() * 10);
  const grade = score >= 92 ? "Grade A+" : "Grade A";
  const price = crop === "Onion" ? 44 : crop === "Banana" ? 52 : 28.5;
  const newLotId = "#LOT-TN-" + Math.floor(100 + Math.random() * 899);

  // Add new lot to Buyer Portal list
  harvestLots.unshift({
    lotId: newLotId,
    farmerId: currentUser.id || "EW-TN-8842",
    crop: crop,
    qty: qty,
    grade: grade,
    pricePerKg: price,
    district: currentUser.district || "Coimbatore",
    status: "Available"
  });

  document.getElementById("statLotCount").innerText = harvestLots.length;

  document.getElementById("qualityResultBox").innerHTML = `
    <div class="alert alert-success">
      <h5 class="fw-bold mb-1"><i class="bi bi-check-circle-fill"></i> ${grade} Certified!</h5>
      <small>Lot <strong>${newLotId}</strong> has been published to the Buyer Portal.</small>
    </div>
    <ul class="list-group mb-3">
      <li class="list-group-item d-flex justify-content-between"><span>Crop &amp; Quantity</span><strong>${crop} (${qty} kg)</strong></li>
      <li class="list-group-item d-flex justify-content-between"><span>Color &amp; Freshness Score</span><strong class="text-success">${score}%</strong></li>
      <li class="list-group-item d-flex justify-content-between"><span>Moisture Content</span><strong>81% (Optimal)</strong></li>
      <li class="list-group-item d-flex justify-content-between"><span>Suggested Mandi Price</span><strong class="text-primary">₹${price}/kg</strong></li>
    </ul>
  `;
}

// ==================== 6. TRANSPORT ETA & COLD STORAGE ====================
function renderTransportStepper() {
  const container = document.getElementById("transportStepper");
  if (!container) return;

  container.innerHTML = transportStages.map((stg, idx) => {
    let circleClass = "step-pending";
    if (idx < currentTransportStage) circleClass = "step-done";
    if (idx === currentTransportStage) circleClass = "step-active";

    return `
      <div class="flex-fill" style="cursor:pointer;" onclick="setTransportStage(${idx})">
        <div class="step-circle ${circleClass}">${idx < currentTransportStage ? "✓" : stg.icon}</div>
        <div class="small fw-semibold" style="font-size: 11px;">${stg.name}</div>
      </div>
    `;
  }).join("");

  const curr = transportStages[currentTransportStage];
  document.getElementById("transportBadge").innerText = curr.name;
  document.getElementById("transportStatusText").innerText = "Current: " + curr.name;
  document.getElementById("pickupEtaVal").innerText = curr.pickupEta;
  document.getElementById("pickupEtaSub").innerText = curr.pickupSub;
  document.getElementById("deliveryEtaVal").innerText = curr.deliveryEta;
}

function setTransportStage(index) {
  currentTransportStage = index;
  renderTransportStepper();
}

function nextTransportStage() {
  currentTransportStage = (currentTransportStage + 1) % transportStages.length;
  renderTransportStepper();
}

function bookColdStorage(hubName) {
  alert("Cold Storage Locker Reserved at " + hubName + " for 1,000 kg! (Frontend Demo)");
}

// ==================== 7. BUYER PORTAL LOTS ====================
function renderBuyerLots() {
  const container = document.getElementById("buyerLotsContainer");
  if (!container) return;

  container.innerHTML = harvestLots.map((lot, index) => `
    <div class="col-md-6">
      <div class="card border-0 shadow-sm rounded-4 h-100">
        <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center">
          <span class="fw-bold text-warning">Farmer ID: #${lot.farmerId}</span>
          <span class="badge bg-success">${lot.grade}</span>
        </div>
        <div class="card-body">
          <h5 class="fw-bold mb-1">${lot.crop} &mdash; ${lot.qty.toLocaleString("en-IN")} kg</h5>
          <p class="small text-muted mb-2">Lot: ${lot.lotId} &bull; District: ${lot.district}</p>
          <div class="p-2 bg-light rounded border d-flex justify-content-between align-items-center mb-3">
            <span>Total Escrow Value:</span>
            <strong class="fs-5 text-success">₹${(lot.qty * lot.pricePerKg).toLocaleString("en-IN")}</strong>
          </div>
          ${lot.status === "Escrow Locked"
            ? `<button class="btn btn-secondary w-100 fw-bold" disabled><i class="bi bi-lock-fill"></i> Escrow Locked</button>`
            : `<button class="btn btn-primary w-100 fw-bold" onclick="lockEscrow(${index})"><i class="bi bi-shield-check"></i> Lock Escrow &amp; Book Pickup</button>`
          }
        </div>
      </div>
    </div>
  `).join("");
}

function lockEscrow(index) {
  harvestLots[index].status = "Escrow Locked";
  alert("Escrow Locked for " + harvestLots[index].lotId + "! Transport has been notified.");
  renderBuyerLots();
}

// ==================== 8. COMPLAINTS SYSTEM (FARMER & BUYER) ====================
const complaintStages = ["Submitted", "Under Review", "Resolved"];

function renderComplaints(role) {
  const list = role === "buyer" ? buyerComplaints : farmerComplaints;
  const containerId = role === "buyer" ? "buyerComplaintsList" : "farmerComplaintsList";
  const countId = role === "buyer" ? "buyerCompCount" : "farmerCompCount";

  document.getElementById(countId).innerText = list.length;
  const container = document.getElementById(containerId);

  container.innerHTML = list.map((c, idx) => {
    const statusText = complaintStages[c.stage];
    const badgeColor = c.stage === 2 ? "bg-success" : c.stage === 1 ? "bg-primary" : "bg-warning text-dark";
    const progressWidth = c.stage === 2 ? 100 : c.stage === 1 ? 66 : 33;

    return `
      <div class="p-3 border rounded-3 mb-3 bg-light">
        <div class="d-flex justify-content-between align-items-center mb-1">
          <strong>${c.id}</strong>
          <span class="badge ${badgeColor}">${statusText}</span>
        </div>
        <div class="small fw-semibold">${c.category} <span class="text-primary">(${c.ref})</span></div>
        <p class="small text-muted my-2">${c.desc}</p>
        <div class="progress mb-2" style="height: 8px;">
          <div class="progress-bar ${c.stage === 2 ? "bg-success" : "bg-primary"}" style="width: ${progressWidth}%;"></div>
        </div>
        <div class="d-flex justify-content-between align-items-center">
          <small class="text-muted">Submitted &rarr; Under Review &rarr; Resolved</small>
          <button class="btn btn-sm btn-outline-dark py-0" onclick="advanceComplaint('${role}', ${idx})">Next Status</button>
        </div>
      </div>
    `;
  }).join("");
}

function submitComplaint(event, role) {
  event.preventDefault();
  const cat = document.getElementById(role === "buyer" ? "buyerCompCategory" : "farmerCompCategory").value;
  const ref = document.getElementById(role === "buyer" ? "buyerCompRef" : "farmerCompRef").value.trim();
  const desc = document.getElementById(role === "buyer" ? "buyerCompDesc" : "farmerCompDesc").value.trim();

  const newComp = {
    id: (role === "buyer" ? "#CMP-BUY-" : "#CMP-2026-") + Math.floor(1000 + Math.random() * 9000),
    category: cat,
    ref: ref || "General",
    desc: desc,
    stage: 0
  };

  if (role === "buyer") {
    buyerComplaints.unshift(newComp);
    document.getElementById("buyerCompDesc").value = "";
  } else {
    farmerComplaints.unshift(newComp);
    document.getElementById("farmerCompDesc").value = "";
  }

  alert("Complaint Raised! Tracking ID: " + newComp.id);
  renderComplaints(role);
}

function advanceComplaint(role, index) {
  const list = role === "buyer" ? buyerComplaints : farmerComplaints;
  list[index].stage = (list[index].stage + 1) % 3;
  renderComplaints(role);
}

// ==================== 9. OFFLINE AGRI HELPER CHAT ====================
function sendChatMessage() {
  const input = document.getElementById("chatInput");
  const msg = input.value.trim();
  if (!msg) return;

  const chatBox = document.getElementById("chatBox");
  chatBox.innerHTML += `
    <div class="text-end mb-2">
      <span class="badge bg-primary mb-1">You</span>
      <div class="d-inline-block p-2 bg-primary text-white rounded small text-start">${msg}</div>
    </div>
  `;

  const lower = msg.toLowerCase();
  let reply = "Thanks for asking! You can check live mandi prices, calculate crop profit, or book cold storage using the top navigation menu.";
  if (lower.includes("onion")) {
    reply = "Small Onion is currently trading around ₹44/kg in Pollachi APMC. Ensure well-drained red loam soil and harvest when 70% tops fall over.";
  } else if (lower.includes("tomato")) {
    reply = "Hybrid Tomato (Grade A) is averaging ₹28.50/kg in Coimbatore. Use our Quality Scanner to get certified before listing to buyers!";
  } else if (lower.includes("storage") || lower.includes("cold")) {
    reply = "Subsidized cold storage hubs are available in Coimbatore and Pollachi at ₹0.50–₹0.60/kg/day. Visit Storage & Transport to reserve a bay.";
  } else if (lower.includes("payment") || lower.includes("escrow")) {
    reply = "All buyer payments are protected in Escrow and settled within 24 hours after weighbridge delivery. If delayed, raise a ticket in Help & Complaints.";
  }

  chatBox.innerHTML += `
    <div class="mb-2">
      <span class="badge bg-success mb-1">Agri Helper</span>
      <div class="p-2 bg-white rounded border small">${reply}</div>
    </div>
  `;

  input.value = "";
  chatBox.scrollTop = chatBox.scrollHeight;
}

// ==================== 10. INITIALIZE ON PAGE LOAD ====================
document.addEventListener("DOMContentLoaded", function() {
  renderMarketTable(marketPrices);
  calculateBudget();
  renderTransportStepper();
  renderBuyerLots();
  renderComplaints("farmer");
  renderComplaints("buyer");
});
