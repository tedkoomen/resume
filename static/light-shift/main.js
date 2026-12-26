(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const scenes = Array.from(document.querySelectorAll(".scene"));
  const videos = scenes.map(scene => scene.querySelector("video"));
  const titles = ["Tidal motion", "Two hearts"];
  const descriptions = [
    "A blue and pink whale swims over a bay at night.",
    "A pair of hearts turns into gold wedding bands and a diamond above a couple."
  ];
  const hero = $(".hero");
  const wide = matchMedia("(min-width:901px)");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const reel = $("dialog");
  const player = $("dialog video");
  let current = 0;
  let paused = reduced.matches || Boolean(navigator.connection?.saveData);
  let visible = true;
  let generation = 0;
  const sync = () => {
    const id = ++generation;
    const active = videos[current];
    $("#toggle").setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
    $("#toggle use").setAttribute("href", paused ? "#play" : "#pause");
    if (paused || document.hidden || !visible || reel.open) {
      active.pause();
      return;
    }
    if (!active.hasAttribute("src")) {
      const slug = scenes[current].dataset.file;
      active.src = "/light-shift/" + slug + (wide.matches ? "-wide" : "") + ".mp4";
    }
    active.muted = true;
    active.play().catch(() => {
      if (generation === id) {
        paused = true;
        sync();
      }
    });
  };
  function select(index) {
    const previous = videos[current];
    previous.pause();
    previous.classList.remove("playing");
    current = (index + scenes.length) % scenes.length;
    const active = videos[current];
    if (active.readyState > 0) active.currentTime = 0;
    scenes.forEach((scene, i) => scene.classList.toggle("active", i === current));
    hero.classList.toggle("second", current === 1);
    $("#caption").textContent = titles[current];
    $("#description").textContent = descriptions[current];
    $("#count").textContent = String(current + 1).padStart(2, "0");
    $(".watch").dataset.reel = current;
    $(".watch").href = "/light-shift/" + scenes[current].dataset.file + ".mp4";
    sync();
  }
  videos.forEach((v, i) => {
    v.addEventListener("playing", () => {
      if (i === current) v.classList.add("playing");
    });
    v.addEventListener("ended", () => {
      if (i === current) select(current + 1);
    });
  });
  $("#prev").onclick = () => select(current - 1);
  $("#next").onclick = () => select(current + 1);
  $("#toggle").onclick = () => { paused = !paused; sync(); };
  $(".controls").hidden = false;
  document.addEventListener("visibilitychange", sync);
  wide.addEventListener("change", () => {
    for (const v of videos) {
      v.classList.remove("playing");
      v.removeAttribute("src");
      v.load();
    }
    sync();
  });
  reduced.addEventListener("change", () => { paused = reduced.matches; sync(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(hero);
  }
  sync();

  document.querySelectorAll("[data-reel]").forEach(link => {
    link.addEventListener("click", event => {
      if (!reel.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      $("#film-title").textContent = titles[Number(link.dataset.reel)] + " · Animation";
      $("dialog a").href = link.href;
      player.src = link.href;
      reel.showModal();
      sync();
      player.play().catch(() => { /* Native controls remain available. */ });
    });
  });
  $("dialog button").onclick = () => reel.close();
  reel.addEventListener("close", () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
    sync();
  });
  function menu(open) {
    $(".menu").setAttribute("aria-expanded", String(open));
    $("#nav").classList.toggle("open", open);
  }
  document.addEventListener("click", event => {
    menu(Boolean(event.target.closest(".menu")) && !$("#nav").classList.contains("open"));
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && $("#nav").classList.contains("open")) {
      menu(false);
      $(".menu").focus();
    }
  });
  const form = $("form");
  const result = $("#result");
  const brief = $("#result textarea");
  function edit() {
    form.hidden = false;
    result.hidden = true;
    $("#copy").textContent = "Copy brief";
  }
  document.querySelectorAll("[data-event]").forEach(link => {
    link.onclick = () => {
      edit();
      $("select").value = link.dataset.event;
    };
  });
  form.onsubmit = event => {
    event.preventDefault();
    brief.value = "Light Shift | Drone light show\n\n" + Array.from(new FormData(form))
      .filter(([, value]) => value.trim())
      .map(([key, value]) => key + ": " + value.trim()).join("\n");
    form.hidden = true;
    result.hidden = false;
    $("#copy").focus();
  };
  $("form button").disabled = false;
  $("#edit").onclick = () => { edit(); $("select").focus(); };
  $("#copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(brief.value);
      $("#copy").textContent = "Copied";
    } catch {
      brief.focus();
      brief.select();
      $("#copy").textContent = "Select and copy";
    }
  };
})();
