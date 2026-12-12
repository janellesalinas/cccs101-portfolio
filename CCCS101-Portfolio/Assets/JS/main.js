document.documentElement.classList.add("js");

var toast = document.createElement("div");
toast.className = "toast";
toast.setAttribute("role", "status");
document.body.appendChild(toast);
var toastTimer;

function say(message) {
  toast.textContent = message;
  toast.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("on");
  }, 3200);
}

var hero = document.querySelector(".hero");
var portrait = document.querySelector(".portrait");
var mona = document.querySelector(".mona");
var mouseX = -999;
var mouseY = -999;

document.addEventListener("pointermove", function (e) {
  mouseX = e.clientX;
  mouseY = e.clientY;
  document.documentElement.style.setProperty("--cx", e.clientX + "px");
  document.documentElement.style.setProperty("--cy", e.clientY + "px");

  if (hero) {
    var box = hero.getBoundingClientRect();
    var insideHero = e.clientY > box.top && e.clientY < box.bottom;
    var middle = box.left + box.width / 2;
    var nearBeam = Math.abs(e.clientX - middle) < 260;
    if (insideHero && nearBeam) {
      hero.classList.add("near");
    } else {
      hero.classList.remove("near");
    }
  }
});

var monaX = -300;
var monaY = -300;
var trailX = -300;
var trailY = -300;

function moveMona() {
  trailX = trailX + (monaX - trailX) * 0.12;
  trailY = trailY + (monaY - trailY) * 0.12;
  mona.style.setProperty("--mx", monaX + "px");
  mona.style.setProperty("--my", monaY + "px");
  mona.style.setProperty("--tx", trailX + "px");
  mona.style.setProperty("--ty", trailY + "px");
  requestAnimationFrame(moveMona);
}

if (mona) {
  mona.addEventListener("pointermove", function (e) {
    var box = mona.getBoundingClientRect();
    monaX = e.clientX - box.left;
    monaY = e.clientY - box.top;
  });
  mona.addEventListener("pointerleave", function () {
    monaX = -300;
    monaY = -300;
  });
  moveMona();
}

var canvas = document.getElementById("dust");
var ctx = canvas.getContext("2d");
var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var dust = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

for (var i = 0; i < 70; i++) {
  dust.push({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: Math.random() * 1.6 + 0.4,
    sideways: (Math.random() - 0.5) * 0.15,
    fall: Math.random() * 0.12 + 0.03,
    wobble: Math.random() * 6.28,
    alpha: Math.random() * 0.35 + 0.12
  });
}

function drawDust() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!calm) {
    for (var n = 0; n < dust.length; n++) {
      var d = dust[n];
      d.wobble = d.wobble + 0.01;
      d.x = d.x + d.sideways + Math.sin(d.wobble) * 0.15;
      d.y = d.y + d.fall;

      var dx = d.x - mouseX;
      var dy = d.y - mouseY;
      var distance = Math.sqrt(dx * dx + dy * dy);
      var glow = 1;
      if (distance < 120) {
        d.x = d.x + (dx / distance) * 1.2;
        d.y = d.y + (dy / distance) * 1.2;
      }
      if (distance < 160) {
        glow = 1.8;
      }

      if (d.y > canvas.height + 5) {
        d.y = -5;
        d.x = Math.random() * canvas.width;
      }
      if (d.x < -5) {
        d.x = canvas.width + 5;
      }
      if (d.x > canvas.width + 5) {
        d.x = -5;
      }

      var alpha = Math.min(d.alpha * glow, 0.8);
      ctx.fillStyle = "rgba(255, 236, 190, " + alpha + ")";
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, 6.283);
      ctx.fill();
    }
  }
  requestAnimationFrame(drawDust);
}
drawDust();

var viewer = document.getElementById("viewer");
var credButtons = document.querySelectorAll(".cred");

function openCredential(button) {
  var image = viewer.querySelector("img");
  var list = document.getElementById("viewer-list");
  var title = button.getAttribute("data-title");
  var items = button.getAttribute("data-items").split("|");

  image.src = button.getAttribute("data-img");
  image.alt = title;
  document.getElementById("viewer-title").textContent = title;

  list.innerHTML = "";
  for (var n = 0; n < items.length; n++) {
    var li = document.createElement("li");
    li.textContent = items[n];
    list.appendChild(li);
  }
  viewer.showModal();
}

if (viewer) {
  for (var c = 0; c < credButtons.length; c++) {
    credButtons[c].addEventListener("click", function () {
      openCredential(this);
    });
  }
  viewer.addEventListener("click", function (e) {
    if (e.target === viewer) {
      viewer.close();
    }
  });
}

var typed = "";

document.addEventListener("keydown", function (e) {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
    return;
  }

  if (e.key.length === 1) {
    typed = (typed + e.key.toLowerCase()).slice(-9);
    if (typed.slice(-9) === "checkmate") {
      say("Checkmate. Well played.");
      document.body.classList.add("shake");
      setTimeout(function () {
        document.body.classList.remove("shake");
      }, 600);
    }
    if (typed.slice(-4) === "mona") {
      say("She was watching you the whole time.");
      if (portrait) {
        portrait.classList.add("full");
        setTimeout(function () {
          portrait.classList.remove("full");
        }, 3000);
      }
    }
  }
});

function readClicks() {
  try {
    var saved = JSON.parse(sessionStorage.getItem("brandClicks") || "null");
    if (saved && Date.now() - saved.time < 1500) {
      return saved.count;
    }
  } catch (err) {}
  return 0;
}

function saveClicks(count) {
  try {
    sessionStorage.setItem("brandClicks", JSON.stringify({ count: count, time: Date.now() }));
  } catch (err) {}
}

function setLights(off) {
  document.body.classList.toggle("lights-out", off);
  try {
    sessionStorage.setItem("lightsOut", off ? "1" : "");
  } catch (err) {}
}

try {
  if (sessionStorage.getItem("lightsOut")) {
    document.body.classList.add("lights-out");
  }
} catch (err) {}

var brand = document.querySelector(".brand");
if (brand) {
  brand.addEventListener("click", function (e) {
    var count = readClicks() + 1;

    var link = new URL(brand.href, window.location.href);
    var samePage = link.pathname.replace(/index\.html$/, "") === window.location.pathname.replace(/index\.html$/, "");
    if (samePage && count < 2) {
      e.preventDefault();
    }

    if (count >= 2) {
      e.preventDefault();
      saveClicks(0);
      var off = !document.body.classList.contains("lights-out");
      setLights(off);
      say(off ? "Power cut. Your cursor is the only light." : "Lights are back on.");
    } else {
      saveClicks(count);
    }
  });
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && document.body.classList.contains("lights-out")) {
    setLights(false);
    say("Lights are back on.");
  }
});

var pawn = document.getElementById("pawn");
var pawnClicks = 0;
if (pawn) {
  pawn.addEventListener("click", function () {
    pawnClicks = pawnClicks + 1;
    if (pawnClicks === 2) {
      pawn.firstChild.textContent = "♛ ";
      say("Pawn promoted to queen.");
    }
  });
  pawn.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pawn.click();
    }
  });
}

if (new Date().getHours() < 5) {
  document.querySelector(".footer p").textContent = "It is past midnight and you are still here. The museum is officially closed, but I will leave a light on.";
}

function skipIntro() {
  document.body.classList.add("skipped");
}

if (document.querySelector(".intro")) {
  if (sessionStorage.getItem("seen")) {
    skipIntro();
  }
  var picks = document.querySelectorAll(".pick");
  for (var p = 0; p < picks.length; p++) {
    picks[p].addEventListener("change", function () {
      sessionStorage.setItem("seen", "1");
    });
  }
  document.querySelector(".skip-link").addEventListener("click", skipIntro);
  if (window.location.hash) {
    skipIntro();
  }
}

var revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  var watcher = new IntersectionObserver(function (entries) {
    for (var r = 0; r < entries.length; r++) {
      if (entries[r].isIntersecting) {
        entries[r].target.classList.add("in");
        watcher.unobserve(entries[r].target);
      }
    }
  });
  for (var s = 0; s < revealItems.length; s++) {
    watcher.observe(revealItems[s]);
  }
} else {
  for (var t = 0; t < revealItems.length; t++) {
    revealItems[t].classList.add("in");
  }
}