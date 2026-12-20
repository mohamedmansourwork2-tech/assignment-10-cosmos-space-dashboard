const NASA_API_KEY = "Kg7hjc6T6NM6Ddw8qCCHWg9hPnPjH6dqBhRLFHjz";
const SPACE_DEVS_URL = "https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=10";
const SOLAR_SYSTEM_URL = "https://api.le-systeme-solaire.net/rest/bodies/?filter[]=isPlanet,eq,true";
 
function initNavigation() {
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll(".app-section");
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = link.dataset.section;

      sections.forEach((sec) => {
        sec.classList.toggle("hidden", sec.id !== targetId);
      });

      navLinks.forEach((nav) => {
        const active = nav.dataset.section === targetId;
        nav.classList.toggle("bg-blue-500/10", active);
        nav.classList.toggle("text-blue-400", active);
        nav.classList.toggle("text-slate-300", !active);
      });

      if (sidebar && window.innerWidth < 1024) {
        sidebar.classList.add("sidebar-mobile");
      }
    });
  });

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener("click", () => {
      sidebar.classList.toggle("sidebar-mobile");
    });
  }
}

 
async function loadAPOD(dateStr = "") {
  const apodLoading = document.getElementById("apod-loading");
  const apodImage = document.getElementById("apod-image");
  const apodTitle = document.getElementById("apod-title");
  const apodDate = document.getElementById("apod-date");
  const apodDateDetail = document.getElementById("apod-date-detail");
  const apodDateInfo = document.getElementById("apod-date-info");
  const apodMediaType = document.getElementById("apod-media-type");
  const apodExplanation = document.getElementById("apod-explanation");
  const apodCopyright = document.getElementById("apod-copyright");
  const resolutionBtn = document.getElementById("Resolution");

  try {
    apodLoading?.classList.remove("hidden");

    const queryDate = dateStr ? `&date=${encodeURIComponent(dateStr)}` : "";
    const dataa = `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}${queryDate}`;
    const res = await fetch(url);
    console.log(dataa );
    if (!res.ok) throw new Error(`APOD HTTP ${res.status}`);
    const data = await res.json();

    if (apodTitle) apodTitle.textContent = data.title || "Untitled";
    if (apodDate) apodDate.textContent = `Astronomy Picture of the Day - ${data.date}`;
    if (apodDateDetail) apodDateDetail.innerHTML = `<i class="far fa-calendar mr-2"></i>${data.date}`;
    if (apodDateInfo) apodDateInfo.textContent = data.date || "-";
    if (apodMediaType) apodMediaType.textContent = data.media_type || "image";
    if (apodExplanation) apodExplanation.textContent = data.explanation || "";
    if (apodCopyright) {
      apodCopyright.textContent = data.copyright ? `© ${data.copyright.trim()}` : "© NASA Public Domain";
    }

    if (apodImage) {
      if (data.media_type === "image") {
        apodImage.src = data.url;
        apodImage.alt = data.title || "APOD";
      } else {
        apodImage.src = "./assets/images/placeholder.webp";
        apodImage.alt = "Video APOD (open full link)";
      }
    }

    if (resolutionBtn) {
      resolutionBtn.onclick = () => {
        const targetUrl = data.hdurl || data.url;
        if (targetUrl) window.open(targetUrl, "_blank", "noopener,noreferrer");
      };
    }
  } catch (err) {
    console.error("APOD Error:", err);
    if (apodExplanation) {
      apodExplanation.textContent = "تعذر تحميل بيانات NASA APOD حالياً. جرّب تاريخاً آخر أو تأكد من الاتصال.";
    }
  } finally {
    apodLoading?.classList.add("hidden");
  }
}

function initAPODControls() {
  const dateInput = document.getElementById("apod-date-input");
  const loadBtn = document.getElementById("load-date-btn");
  const todayBtn = document.getElementById("today-apod-btn");

  const todayStr = new Date().toISOString().split("T")[0];
  if (dateInput) {
    dateInput.max = todayStr;
    if (!dateInput.value) dateInput.value = todayStr;
  }

  loadBtn?.addEventListener("click", () => {
    if (dateInput?.value) loadAPOD(dateInput.value);
  });

  todayBtn?.addEventListener("click", () => {
    if (dateInput) dateInput.value = todayStr;
    loadAPOD(todayStr);
  });

  loadAPOD(dateInput?.value || "");
}

// -------------------- 3. Launches (SpaceDevs) --------------------
async function loadLaunches() {
  const featuredEl = document.getElementById("featured-launch");
  const gridEl = document.getElementById("launches-grid");
  const countDesktop = document.getElementById("launches-count");
  const countMobile = document.getElementById("launches-count-mobile");

  try {
    const res = await fetch(SPACE_DEVS_URL);
    if (!res.ok) throw new Error(`Launches HTTP ${res.status}`);
    const data = await res.json();
    const launches = Array.isArray(data.results) ? data.results : [];

    if (!launches.length) return;

    if (countDesktop) countDesktop.textContent = `${launches.length} Launches`;
    if (countMobile) countMobile.textContent = `${launches.length}`;

    const [featured, ...rest] = launches;
    const featuredImg = featured.image || "./assets/images/launch-placeholder.png";
    const netDate = featured.net ? new Date(featured.net) : null;
    const daysLeft = netDate ? Math.max(0, Math.ceil((netDate - Date.now()) / 86400000)) : "-";

    if (featuredEl) {
      featuredEl.innerHTML = `
        <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden">
          <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
            <div class="flex flex-col justify-between">
              <div>
                <div class="flex items-center gap-3 mb-4">
                  <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold">
                    Featured Launch
                  </span>
                  <span class="px-4 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold">
                    ${featured.status?.abbrev || "TBD"}
                  </span>
                </div>
                <h3 class="text-3xl font-bold mb-3">${featured.name || "Mission"}</h3>
                <p class="text-slate-400 mb-4">${featured.launch_service_provider?.name || "Agency"} — ${featured.rocket?.configuration?.name || "Rocket"}</p>
                <div class="inline-flex items-center gap-3 px-6 py-3 bg-blue-500/20 rounded-xl mb-6">
                  <div>
                    <p class="text-2xl font-bold text-blue-400">${daysLeft}</p>
                    <p class="text-xs text-slate-400">Days Until Launch</p>
                  </div>
                </div>
                <p class="text-slate-300 leading-relaxed mb-6">${featured.mission?.description || "No mission description available."}</p>
              </div>
            </div>
            <div class="relative min-h-[320px] rounded-2xl overflow-hidden bg-slate-900/50">
              <img src="${featuredImg}" alt="${featured.name}" class="w-full h-full object-cover"
                onerror="this.src='./assets/images/launch-placeholder.png'" />
            </div>
          </div>
        </div>
      `;
    }

    if (gridEl) {
      gridEl.innerHTML = rest
        .map((item) => {
          const img = item.image || "./assets/images/launch-placeholder.png";
          const dateLabel = item.net ? new Date(item.net).toUTCString().slice(0, 16) : "TBD";
          return `
            <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden">
              <div class="relative h-48 bg-slate-900/50">
                <img src="${img}" alt="${item.name}" class="w-full h-full object-cover"
                  onerror="this.src='./assets/images/launch-placeholder.png'" />
                <span class="absolute top-3 right-3 px-3 py-1 bg-blue-500/90 rounded-full text-xs font-semibold">
                  ${item.status?.abbrev || "TBD"}
                </span>
              </div>
              <div class="p-5">
                <h4 class="font-bold text-lg mb-2 line-clamp-2">${item.name || "Launch"}</h4>
                <p class="text-sm text-slate-400 mb-3">${item.launch_service_provider?.name || "Unknown"}</p>
                <p class="text-xs text-slate-300 mb-1">${dateLabel}</p>
                <p class="text-xs text-slate-400 line-clamp-1">${item.pad?.location?.name || "Location TBD"}</p>
              </div>
            </div>
          `;
        })
        .join("");
    }
  } catch (err) {
    console.error("Launches Error:", err);
  }
}

// -------------------- 4. Planets (Solar System OpenData) --------------------
const PLANET_ASSETS = {
  mercury: "./assets/images/mercury.png",
  venus: "./assets/images/venus.png",
  earth: "./assets/images/earth.png",
  mars: "./assets/images/mars.png",
  jupiter: "./assets/images/jupiter.png",
  saturn: "./assets/images/saturn.png",
  uranus: "./assets/images/uranus.png",
  neptune: "./assets/images/neptune.png",
};

let planetsCache = [];

function renderPlanetDetails(planetId) {
  const body = planetsCache.find((b) => b.englishName?.toLowerCase() === planetId);
  if (!body) return;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined && val !== null && val !== "") el.textContent = val;
  };

  const imgEl = document.getElementById("planet-detail-image");
  if (imgEl) {
    imgEl.src = PLANET_ASSETS[planetId] || "./assets/images/earth.png";
    imgEl.alt = body.englishName;
  }

  setText("planet-detail-name", body.englishName);
  setText("planet-distance", body.semimajorAxis ? `${body.semimajorAxis.toLocaleString()} km` : undefined);
  setText("planet-radius", body.meanRadius ? `${body.meanRadius.toLocaleString()} km` : undefined);
  setText("planet-density", body.density ? `${body.density} g/cm³` : undefined);
  setText("planet-orbital-period", body.sideralOrbit ? `${body.sideralOrbit} days` : undefined);
  setText("planet-rotation", body.sideralRotation ? `${body.sideralRotation} hours` : undefined);
  setText("planet-moons", Array.isArray(body.moons) ? body.moons.length : 0);
  setText("planet-gravity", body.gravity ? `${body.gravity} m/s²` : undefined);
  setText("planet-discoverer", body.discoveredBy || "Known since antiquity");
  setText("planet-discovery-date", body.discoveryDate || "Ancient");
  setText("planet-body-type", body.bodyType || "Planet");
  setText("planet-perihelion", body.perihelion ? `${body.perihelion.toLocaleString()} km` : undefined);
  setText("planet-aphelion", body.aphelion ? `${body.aphelion.toLocaleString()} km` : undefined);
  setText("planet-eccentricity", body.eccentricity ?? undefined);
  setText("planet-inclination", body.inclination !== undefined ? `${body.inclination}°` : undefined);
  setText("planet-axial-tilt", body.axialTilt !== undefined ? `${body.axialTilt}°` : undefined);
  setText("planet-escape", body.escape ? `${(body.escape / 1000).toFixed(2)} km/s` : undefined);
}

async function loadPlanets() {
  try {
    const res = await fetch(SOLAR_SYSTEM_URL);
    if (!res.ok) throw new Error(`Planets HTTP ${res.status}`);
    const data = await res.json();
    planetsCache = Array.isArray(data.bodies) ? data.bodies : [];

    document.querySelectorAll(".planet-card").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.dataset.planetId;
        if (id) renderPlanetDetails(id);
      });
    });

    if (planetsCache.length) renderPlanetDetails("earth");
  } catch (err) {
    console.error("Planets Error:", err);
  }
}

// -------------------- Init --------------------
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initAPODControls();
  loadLaunches();
  loadPlanets();
});