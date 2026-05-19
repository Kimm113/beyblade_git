/* =========================
   TACTICAL COMBAT STATE
========================= */
let beyblades  = [];   // Default registry assets loaded from JSON
let customBeys = [];   // Custom assets parsed out of LocalStorage
let activeBey1 = null; // Target Client Active Configuration
let activeBey2 = null; // Target Enemy Active Configuration

/* =========================
   SIMULATION PARAMETER INITIALIZATION
========================= */
fetch("battle.json")
  .then(res => res.json())
  .then(data => {
    beyblades = data;
    loadCustomSelector();
    loadDefaultSelector();
  });

/* =========================
   INTERFACE RENDERING PIPELINE
========================= */
function updateBar(barId, valId, value, colorClass){
  const bar = document.getElementById(barId);
  const val = document.getElementById(valId);
  const pct = (Math.min(value, 10) / 10 * 100) + "%";
  bar.innerHTML = '<div class="bar-fill ' + colorClass + '" style="width:' + pct + '"></div>';
  if(val) val.textContent = value;
}

function updateStars(containerId, value){
  const el = document.getElementById(containerId);
  el.innerHTML = "";
  for(let i = 0; i < 5; i++){
    const star = document.createElement("div");
    star.className = "star " + (i < value ? "on" : "off");
    star.innerHTML = "★";
    el.appendChild(star);
  }
}

/* =========================
   BLUEPRINT COMPILER INTERFACES
========================= */
function loadCustomSelector(){
  const select = document.getElementById("custom-selector");
  select.innerHTML = "";

  const saved = localStorage.getItem("beySaves");
  if(saved){
    customBeys = JSON.parse(saved);
  } else {
    customBeys = [];
  }

  if(customBeys.length === 0){
    const opt = document.createElement("option");
    opt.value = "none";
    opt.textContent = "NO BLUEPRINTS FOUND";
    select.appendChild(opt);
    activeBey1 = null;
    clearSide(1);
    return;
  }

  customBeys.forEach((bey, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = bey.name.toUpperCase();
    select.appendChild(opt);
  });

  selectCustom();
}

function loadDefaultSelector(){
  const select = document.getElementById("default-selector");
  select.innerHTML = "";

  if(beyblades.length === 0){
    const opt = document.createElement("option");
    opt.value = "none";
    opt.textContent = "CORE MATRIX EMPTY";
    select.appendChild(opt);
    activeBey2 = null;
    clearSide(2);
    return;
  }

  beyblades.forEach((bey, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = bey.name.toUpperCase();
    select.appendChild(opt);
  });

  selectDefault();
}

/* =========================
   ASSET STATE ALLOCATION LOGIC
========================= */
function selectCustom(){
  const val = document.getElementById("custom-selector").value;
  if(val === "none" || customBeys.length === 0){
    activeBey1 = null;
    clearSide(1);
    return;
  }
  const bey = customBeys[parseInt(val)];
  activeBey1 = {
    name: bey.name,
    atk: bey.stats.atk,
    def: bey.stats.def,
    stm: bey.stats.stm,
    image: bey.image,
    rating: bey.rating || 3
  };

  const bey1img = document.getElementById("bey1-img");
  bey1img.src = activeBey1.image;
  bey1img.style.display = "";
  updateBar("atk1-bar", "atk1-val", activeBey1.atk, "red");
  updateBar("def1-bar", "def1-val", activeBey1.def, "blue");
  updateBar("stm1-bar", "stm1-val", activeBey1.stm, "green");
  updateStars("stars1", activeBey1.rating);
}

function selectDefault(){
  const val = document.getElementById("default-selector").value;
  if(val === "none" || beyblades.length === 0){
    activeBey2 = null;
    clearSide(2);
    return;
  }
  const bey = beyblades[parseInt(val)];
  
  let total = bey.atk + bey.def + bey.stm;
  let rating = 1;
  if      (total >= 20) rating = 5;
  else if (total >= 17) rating = 4;
  else if (total >= 14) rating = 3;
  else if (total >= 10) rating = 2;

  activeBey2 = {
    name: bey.name,
    atk: bey.atk,
    def: bey.def,
    stm: bey.stm,
    image: bey.image,
    rating: rating
  };

  const bey2img = document.getElementById("bey2-img");
  bey2img.src = activeBey2.image;
  bey2img.style.display = "";
  updateBar("atk2-bar", "atk2-val", activeBey2.atk, "red");
  updateBar("def2-bar", "def2-val", activeBey2.def, "blue");
  updateBar("stm2-bar", "stm2-val", activeBey2.stm, "green");
  updateStars("stars2", activeBey2.rating);
}

function clearSide(sideNum){
  const imgEl = document.getElementById(`bey${sideNum}-img`);
  imgEl.src = "";
  imgEl.style.display = "none";
  updateBar(`atk${sideNum}-bar`, `atk${sideNum}-val`, 0, "red");
  updateBar(`def${sideNum}-bar`, `def${sideNum}-val`, 0, "blue");
  updateBar(`stm${sideNum}-bar`, `stm${sideNum}-val`, 0, "green");
  updateStars(`stars${sideNum}`, 0);
}

/* =========================
   COMBAT SIMULATOR TIMELINE ENGINE
========================= */
function startBattle(){
  if(!activeBey1 || !activeBey2){
    alert("CRITICAL ERROR: ALLOCATE TARGET ASSETS BEFORE LINKING SYSTEM.");
    return;
  }

  /* Map images into the matrix engine */
  document.getElementById("anim-bey1").src = activeBey1.image;
  document.getElementById("anim-bey2").src = activeBey2.image;

  /* State reset commands */
  const overlay = document.getElementById("battle-overlay");
  const phase1  = document.getElementById("phase-battle");
  const phaseVid = document.getElementById("phase-video");
  const phase2  = document.getElementById("phase-winner");
  const video   = document.getElementById("clash-video");

  overlay.classList.add("visible");
  phase1.classList.remove("hidden");
  phaseVid.classList.remove("visible");
  phase2.classList.remove("visible");

  /* Reset position metrics */
  const b1 = document.getElementById("anim-bey1");
  const b2 = document.getElementById("anim-bey2");
  b1.style.transform = "translateX(0px)";
  b2.style.transform = "translateX(0px)";

  /* Run countdown protocol */
  let count = 3;
  const cdEl = document.getElementById("battle-countdown");
  cdEl.style.display = "block";
  cdEl.textContent = count;

  let timer = setInterval(() => {
    count--;
    if(count > 0){
      cdEl.textContent = count;
    } else if(count === 0){
      cdEl.textContent = "LAUNCH";
      triggerLaunchAnimation();
    } else {
      clearInterval(timer);
      cdEl.style.display = "none";
      runClashSequence();
    }
  }, 1000);
}

/* =========================
   TACTICAL ANIMATION SUBSYSTEMS
========================= */
function triggerLaunchAnimation(){
  const b1 = document.getElementById("anim-bey1");
  const b2 = document.getElementById("anim-bey2");

  b1.style.transition = "transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)";
  b2.style.transition = "transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)";

  /* Rapid displacement calculations */
  b1.style.transform = "translateX(180px)";
  b2.style.transform = "translateX(-180px)";
}

function runClashSequence(){
  const flash  = document.getElementById("clash-flash");
  const sparks = document.getElementById("clash-sparks");

  /* Impact Spark Simulation */
  sparks.style.opacity   = "1";
  sparks.style.transform = "scale(3)";
  sparks.style.transition = "transform 0.3s ease-out, opacity 0.3s ease";

  setTimeout(() => {
    /* Critical Kinetic Flash */
    flash.style.opacity = "1";
    flash.style.transition = "none";

    setTimeout(() => {
      flash.style.transition = "opacity 0.6s ease";
      flash.style.opacity = "0";
      
      /* Shift context into video hardware */
      document.getElementById("phase-battle").classList.add("hidden");
      const phaseVid = document.getElementById("phase-video");
      phaseVid.classList.add("visible");

      const video = document.getElementById("clash-video");
      video.currentTime = 0;
      video.play().catch(e => console.log("Media driver blocked initialization:", e));

      video.onended = () => {
        phaseVid.classList.remove("visible");
        calculateCombatResult();
      };
    }, 100);
  }, 400);
}

/* =========================
   COMBAT MATRIX CALCULATION ENGINE
========================= */
function calculateCombatResult(){
  /* Score generation calculations */
  const r1 = Math.random() * 25 + (activeBey1.atk * 1.5) + (activeBey1.def * 1.0) + (activeBey1.stm * 0.8);
  const r2 = Math.random() * 25 + (activeBey2.atk * 1.5) + (activeBey2.def * 1.0) + (activeBey2.stm * 0.8);

  let winner = null;
  if(r1 >= r2){
    winner = activeBey1;
  } else {
    winner = activeBey2;
  }

  document.getElementById("winner-name").textContent = winner.name.toUpperCase();

  const winnerStatsEl = document.getElementById("winner-stats");
  const fmt = (b) => `ATK ${b.atk} | DEF ${b.def} | STM ${b.stm}`;
  
  winnerStatsEl.innerHTML = `
    <div style="font-weight:700; color:#ff2d6d; margin-bottom:6px;">SIMULATION MATCH DE-LOG COMPLETED</div>
    <div style="opacity:0.85">${activeBey1.name.toUpperCase()}: ${fmt(activeBey1)}</div>
    <div style="opacity:0.85; margin-top:4px">${activeBey2.name.toUpperCase()}: ${fmt(activeBey2)}</div>
  `;

  const phase2 = document.getElementById("phase-winner");
  phase2.classList.add("visible");

  /* Setup modal click framework */
  setTimeout(() => {
    document.getElementById("battle-overlay").addEventListener("click", closeBattleOverlay, { once: true });
  }, 600);
}

function closeBattleOverlay(){
  const overlay = document.getElementById("battle-overlay");
  const video   = document.getElementById("clash-video");
  
  video.pause();
  overlay.classList.remove("visible");

  /* Wipe visual transitions clean */
  const sparks = document.getElementById("clash-sparks");
  sparks.style.transform = "scale(0)";
  sparks.style.opacity = "0";
  sparks.style.transition = "none";
}