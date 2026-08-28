/* ============================================================
   Interactive Graduation Invitation
   From First Day to Graduation Day
   ------------------------------------------------------------
   EDIT THIS BLOCK to publish the real event details.
   Leave a value as a [PLACEHOLDER] and the related action will
   politely tell the visitor the detail is coming soon.
   ============================================================ */
const EVENT = {
  graduate: "Ayesha Khan",
  university: "University of Karachi",
  date: "Saturday, 20 December 2026",          // e.g. "Saturday, 12 September 2026"
  time: "5:00 PM",          // e.g. "5:00 PM"
  venue: "Convocation Hall, University of Karachi, Karachi",        // e.g. "Great Hall, Example University, Lahore"
  mapsUrl: "",             // real Google Maps link, e.g. https://maps.app.goo.gl/xxxx
  isoStart: "2026-12-20T17:00:00",            // e.g. "2026-09-12T17:00:00"
  isoEnd: "2026-12-20T20:00:00",            // e.g. "2026-09-12T20:00:00"
};


gsap.registerPlugin(ScrollTrigger);

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const isPlaceholder = (v) => !v || /^\[.*\]$/.test(v);

/* ------------------------------------------------------------
   Smooth scrolling (Lenis) wired into ScrollTrigger
   ------------------------------------------------------------ */
let lenis;
function initSmoothScroll() {
  lenis = new Lenis({ duration: 1.25, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop(); // locked until the journey begins
}

/* ------------------------------------------------------------
   Optional, user-initiated sound (tiny synthesized cues only)
   ------------------------------------------------------------ */
const Sound = (() => {
  let ctx = null;
  let on = false;
  const enable = () => {
    on = !on;
    if (on && !ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return on;
  };
  const play = (freq = 220, dur = 0.5, type = "sine", gain = 0.05) => {
    if (!on || !ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(gain, ctx.currentTime + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  };
  return { enable, play };
})();

function initSoundToggle() {
  const btn = $("#soundToggle");
  btn.addEventListener("click", () => {
    const on = Sound.enable();
    btn.textContent = on ? "Sound on" : "Sound off";
    btn.setAttribute("aria-pressed", String(on));
    if (on) Sound.play(320, 0.4, "sine", 0.03);
  });
}

/* ============================================================
   ACT I — the cap appears, then lifts and reveals the diploma
   ============================================================ */
function initIntro() {
  const cap = $("#capObject");

  gsap.set(cap, { autoAlpha: 0, y: 26, scale: 0.94 });

  const entry = gsap.timeline({ defaults: { ease: "power3.out" } });
  entry
    .to(cap, { autoAlpha: 1, y: 0, scale: 1, duration: 2 })
    .to("#introLine", { opacity: 1, y: 0, duration: 1.6 }, "-=0.6")
    .to("#introHint", { opacity: 1, duration: 1.4 }, "-=0.7") // quiet beat before the prompt
    .to("#introHint", { opacity: 0.35, duration: 1.8, repeat: -1, yoyo: true }, ">");

  cap.addEventListener("click", () => {
    if (cap.dataset.used) return;
    cap.dataset.used = "1";
    Sound.play(180, 0.6, "triangle", 0.04);
    revealDiploma();
  }, { once: false });
}

/* The cap lifts away; the camera follows upward and the diploma
   rises into the space the cap leaves behind. */
function revealDiploma() {
  const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });

  tl.to("#introLine, #introHint", { opacity: 0, duration: 0.8, ease: "power2.out" }, 0)
    .to("#capObject", { y: -40, rotate: -4, scale: 1.04, duration: 1, ease: "power2.out" }, 0)
    .to("#capObject", { y: "-70vh", rotate: -14, scale: 0.82, duration: 2.2 }, 0.7)
    .to("#introStage", { backgroundColor: "#f9f6ef", duration: 2 }, 0.7)
    .to("#diplomaStage", { opacity: 1, duration: 1.8, ease: "power2.out" }, 1.1)
    .fromTo("#diploma", { y: 120, scale: 0.9 }, { y: 0, scale: 1, duration: 2.2 }, 1.1)
    .to("#ribbonHint", { opacity: 1, duration: 1.2 }, 2.6)
    .add(() => {
      $("#diplomaStage").classList.add("is-live");
      $("#diplomaStage").setAttribute("aria-hidden", "false");
      $("#introStage").style.pointerEvents = "none";
    });
}

/* ============================================================
   ACT II — the ribbon loosens, the diploma unrolls
   ============================================================ */
function initDiploma() {
  const ribbon = $("#ribbon");

  ribbon.addEventListener("click", () => {
    if (ribbon.dataset.used) return;
    ribbon.dataset.used = "1";
    Sound.play(140, 0.9, "sine", 0.04);
    unrollDiploma();
  });

  $("#beginJourney").addEventListener("click", beginJourney);
}

function unrollDiploma() {
  const wide = Math.min(880, window.innerWidth * 0.88);
  const tl = gsap.timeline();

  // 1. the ribbon loosens, slides off the paper and falls away
  tl.to("#ribbonHint", { opacity: 0, duration: 0.5 }, 0)
    .to(".ribbon__knot", { scale: 0.8, duration: 0.6, ease: "power2.out" }, 0)
    .to(".ribbon__tail--a", { rotate: 34, y: 16, duration: 0.9, ease: "power2.out" }, 0)
    .to(".ribbon__tail--b", { rotate: -30, y: 14, duration: 0.9, ease: "power2.out" }, 0)
    .to("#ribbon", { x: -60, y: 190, rotate: -18, opacity: 0, duration: 1.4, ease: "power2.in" }, 0.5)

    // 2. the rolled paper opens from the centre outwards
    .to("#diplomaSheet", { width: wide, duration: 2.6, ease: "power3.inOut" }, 0.9)
    .to("#rollLeft", { x: -(wide / 2 - 30), duration: 2.6, ease: "power3.inOut" }, 0.9)
    .to("#rollRight", { x: (wide / 2 - 30), duration: 2.6, ease: "power3.inOut" }, 0.9)
    .to("#rollLeft, #rollRight", { width: 14, opacity: 0.65, duration: 1.6, ease: "power2.out" }, 1.6)

    // 3. the message settles onto the open page and stays
    .to("#sheetContent", { opacity: 1, duration: 1.4, ease: "power2.out" }, 2.6)
    .fromTo("#sheetContent > *", { y: 22, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, stagger: 0.16, ease: "power2.out" }, 2.7)
    .to(".seal", { opacity: 1, duration: 1.2, ease: "power2.out" }, 3.4);
}

/* ------------------------------------------------------------
   Begin the Journey — the paper lifts and becomes the next scene
   ------------------------------------------------------------ */
function beginJourney() {
  const story = $("#story");
  story.hidden = false;
  ScrollTrigger.refresh();

  const tl = gsap.timeline({
    defaults: { ease: "power3.inOut" },
    onComplete: () => {
      $("#introStage").remove();
      $("#diplomaStage").remove();
      document.body.classList.remove("is-locked");
      lenis.start();
      // Scenes are built only once the story is measurable on screen.
      initMemoryBook();
      initCampus();
      initHall();
      initCapToss();
      initInvitationCard();
      ScrollTrigger.refresh();
    },
  });

  Sound.play(210, 0.8, "sine", 0.035);

  tl.to("#sheetContent", { opacity: 0, y: -30, duration: 1 }, 0)
    .to("#diploma", { y: "-24vh", scale: 1.9, duration: 2.2 }, 0.2)   // camera moves through the paper
    .to("#diplomaStage", { opacity: 0, duration: 1.4, ease: "power2.inOut" }, 1.2)
    .to("#introStage", { opacity: 0, duration: 1 }, 1.2);
}

/* ============================================================
   MEMORY BOOK — cover opens, then scroll turns the pages
   ============================================================ */
function initMemoryBook() {
  const cover = $("#bookCover");
  const spreads = $$("[data-spread]");

  const openCover = () => {
    if (cover.dataset.open) return;
    cover.dataset.open = "1";
    Sound.play(120, 0.7, "triangle", 0.045);
    gsap.to(cover, {
      rotateY: -168,
      duration: 2.1,
      ease: "power3.inOut",
      transformOrigin: "left center",
      onComplete: () => gsap.set(cover, { pointerEvents: "none", opacity: 0 }),
    });
    gsap.to(spreads[0], { opacity: 1, duration: 1.2, ease: "power2.out", delay: 0.9 });
  };

  cover.addEventListener("click", openCover);

  // The first page never gets stuck behind an unopened cover.
  ScrollTrigger.create({
    trigger: "#chapterBook",
    start: "top top+=120",
    once: true,
    onEnter: openCover,
  });

  // Scroll-scrubbed page turns: each memory holds long enough to read.
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: "#chapterBook",
      start: "top top",
      end: "bottom bottom",
      pin: ".pin--book",
      scrub: 1,
    },
  });

  spreads.forEach((spread, i) => {
    if (i > 0) {
      tl.fromTo(spread,
        { opacity: 0, scale: 0.96, yPercent: 4 },
        { opacity: 1, scale: 1, yPercent: 0, duration: 1, ease: "power2.out" });
      tl.add(() => Sound.play(160 + i * 10, 0.35, "triangle", 0.03));
    }
    tl.to({}, { duration: 1.9 }); // the page rests, fully readable
    if (i < spreads.length - 1) {
      tl.to(spread, { opacity: 0, scale: 1.02, yPercent: -3, duration: 0.9, ease: "power2.inOut" });
    }
  });

  // The book closes as the chapter ends and hands over to the campus.
  tl.to("#book", { rotateX: 18, scale: 0.82, opacity: 0, duration: 1.4, ease: "power3.inOut" });
}

/* ============================================================
   CAMPUS — milestones appear along the path and stay
   ============================================================ */
function initCampus() {
  gsap.fromTo("#campusImage",
    { scale: 1.18, yPercent: 3 },
    {
      scale: 1, yPercent: -3, ease: "none",
      scrollTrigger: { trigger: "#chapterCampus", start: "top bottom", end: "bottom top", scrub: true },
    });

  const items = $$("#milestones li");
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: "#chapterCampus",
      start: "top top",
      end: "bottom bottom",
      pin: ".pin--campus",
      scrub: 1,
    },
  });

  items.forEach((li, i) => {
    tl.fromTo(li,
      { opacity: 0, y: 26, filter: "blur(6px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power2.out" });
    tl.to({}, { duration: 0.7 });
    // earlier milestones stay visible, just quieter
    if (i > 0) tl.to(items[i - 1], { opacity: 0.34, duration: 0.6, ease: "power2.out" }, "<");
  });
  tl.to({}, { duration: 1.2 });
}

/* ============================================================
   GRADUATION HALL — doors, staged reveal, certificate moment
   ============================================================ */
function initHall() {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: "#chapterHall",
      start: "top top",
      end: "bottom bottom",
      pin: ".pin--hall",
      scrub: 1,
    },
  });

  // doors
  tl.to(".door--l", { rotateY: 82, duration: 2, ease: "power3.inOut" }, 0)
    .to(".door--r", { rotateY: -82, duration: 2, ease: "power3.inOut" }, 0)
    .to("#doors", { opacity: 0, duration: 0.6 }, 1.8)
    .add(() => Sound.play(90, 1.2, "sine", 0.04), 0.1)

    // staged reveal: lights → podium/room → screen → audience → full hall
    .to("#hallLights", { opacity: 1, duration: 1.4, ease: "power2.out" }, 1.4)
    .to("#hallImage", { opacity: 0.4, scale: 1.04, duration: 2, ease: "power2.out" }, 2)
    .to("#hallScreen", { opacity: 1, duration: 1.4, ease: "power2.out" }, 3)
    .to(".screen__a", { opacity: 1, duration: 1.2, ease: "power2.out" }, 3.4)
    .to({}, { duration: 1.6 })
    .to(".screen__a", { opacity: 0, duration: 0.9 })
    .to(".screen__b", { opacity: 1, duration: 1.2, ease: "power2.out" })
    .to("#hallImage", { opacity: 0.72, duration: 1.6, ease: "power2.out" }, "<")
    .to({}, { duration: 1.6 })

    // the graduate walks toward the stage under a soft spotlight
    .to("#hallSpot", { opacity: 1, duration: 1.4, ease: "power2.out" })
    .to("#hallGraduate", { opacity: 1, duration: 1.2, ease: "power2.out" }, "<")
    .to("#hallGraduate", { yPercent: -6, scale: 0.92, duration: 2.6, ease: "power2.inOut" }, "<")
    .to({}, { duration: 1 })

    // the certificate becomes the focus
    .to("#hallCertificate", { opacity: 1, scale: 1.06, duration: 1.6, ease: "power2.out" })
    .to("#hallCaption", { opacity: 1, duration: 1.2, ease: "power2.out" }, "<")
    .to({}, { duration: 2.4 })
    .to("#hallCertificate", { opacity: 0, duration: 1 })
    .to("#hallCaption", { opacity: 0, duration: 1 }, "<")
    .to("#hallGraduate", { opacity: 0, duration: 1 }, "<")
    .to(".screen__b", { opacity: 0, duration: 1 }, "<")
    .to(".pin--hall", { backgroundColor: "#e9dfc9", duration: 1.6, ease: "power2.inOut" })
    .to("#hallImage, #hallDark, #hallLights, #hallScreen, #hallSpot", { opacity: 0, duration: 1.4 }, "<");
}

/* ============================================================
   CAP TOSS — a controlled number of caps, scroll-driven
   ============================================================ */
function initCapToss() {
  const canvas = $("#capCanvas");
  const ctx = canvas.getContext("2d");
  const CAPS = window.innerWidth < 700 ? 14 : 26;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0;
  let progress = 0;

  const caps = Array.from({ length: CAPS }, (_, i) => ({
    x: 0.08 + Math.random() * 0.84,
    delay: (i / CAPS) * 0.35 + Math.random() * 0.1,
    power: 0.75 + Math.random() * 0.5,
    drift: (Math.random() - 0.5) * 0.22,
    spin: (Math.random() - 0.5) * 3.2,
    size: 0.6 + Math.random() * 0.7,
  }));

  function resize() {
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  function drawCap(x, y, s, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s, s);
    // board
    ctx.fillStyle = "#141d2a";
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(24, 0); ctx.lineTo(0, 14); ctx.lineTo(-24, 0);
    ctx.closePath(); ctx.fill();
    // tassel
    ctx.strokeStyle = "#c7a76c";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, 16); ctx.stroke();
    ctx.fillStyle = "#c7a76c";
    ctx.fillRect(14, 16, 4, 10);
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    caps.forEach((c) => {
      const t = Math.max(0, Math.min(1, (progress - c.delay) / 0.65));
      if (t <= 0) return;
      // simple ballistic arc: up fast, then falling back naturally
      const arc = (t * 2 - 1);
      const y = H * 0.92 - (1 - arc * arc) * H * 0.9 * c.power;
      const x = W * (c.x + c.drift * t);
      const alpha = t < 0.06 ? t / 0.06 : 1;
      ctx.globalAlpha = alpha;
      drawCap(x, y, c.size, c.spin * t);
    });
    ctx.globalAlpha = 1;
  }
  render();

  // Final words — each one holds before the next arrives.
  const lines = $$("[data-sky-line]");
  const words = gsap.timeline();
  words.to({}, { duration: 1.2 });
  lines.forEach((line, i) => {
    words.fromTo(line, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, ease: "power2.out" });
    words.to({}, { duration: 1.8 });
    if (i < lines.length - 1) words.to(line, { opacity: 0, y: -18, duration: 0.9, ease: "power2.inOut" });
  });

  // One trigger drives both the caps and the closing words.
  ScrollTrigger.create({
    trigger: "#chapterSky",
    start: "top top",
    end: "bottom bottom",
    pin: ".pin--sky",
    scrub: 1,
    animation: words,
    onRefresh: () => { resize(); render(); },
    onUpdate: (self) => { progress = self.progress * 1.3; render(); },
  });
}

/* ============================================================
   FINAL CARD + actions
   ============================================================ */
function initContent() {
  $(".invite__name").textContent = EVENT.graduate;
  const meta = $$(".invite__meta dd");
  meta[0].textContent = EVENT.date;
  meta[1].textContent = EVENT.time;
  meta[2].textContent = EVENT.venue;
  $(".sheet__content .eyebrow").textContent = EVENT.university;
}

function initInvitationCard() {
  gsap.from("#inviteCard", {
    opacity: 0, y: 60, duration: 1.6, ease: "power3.out",
    scrollTrigger: { trigger: "#inviteCard", start: "top 85%" },
  });

  const note = $("#inviteNote");
  const say = (msg) => {
    note.textContent = msg;
    gsap.fromTo(note, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power2.out" });
  };

  // View Location — real map link only
  $("#btnMap").addEventListener("click", () => {
    if (EVENT.mapsUrl) { window.open(EVENT.mapsUrl, "_blank", "noopener"); return; }
    if (!isPlaceholder(EVENT.venue)) {
      window.open("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(EVENT.venue), "_blank", "noopener");
      return;
    }
    say("The venue will be shared soon.");
  });

  // Add to Calendar — generates a real .ics once date/time exist
  $("#btnCal").addEventListener("click", () => {
    if (!EVENT.isoStart) { say("The date and time will be shared soon."); return; }
    const fmt = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, "");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT",
      `DTSTART:${fmt(EVENT.isoStart)}`,
      `DTEND:${fmt(EVENT.isoEnd || EVENT.isoStart)}`,
      `SUMMARY:Graduation Celebration — ${EVENT.graduate}`,
      `LOCATION:${EVENT.venue}`,
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url; a.download = "graduation.ics"; a.click();
    URL.revokeObjectURL(url);
    say("Calendar invitation downloaded.");
  });

  // Share
  $("#btnShare").addEventListener("click", async () => {
    const data = { title: "Graduation Celebration", text: `You're invited to celebrate with ${EVENT.graduate}.`, url: location.href };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(location.href);
      say("Invitation link copied.");
    } catch { say("Invitation link: " + location.href); }
  });

  initRsvp();
}

function initRsvp() {
  const modal = $("#rsvpModal");
  const confirm = $("#rsvpConfirm");

  const open = () => {
    modal.hidden = false;
    gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" });
    gsap.fromTo(".modal__panel", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out" });
  };
  const close = () => {
    gsap.to(modal, { opacity: 0, duration: 0.5, ease: "power2.inOut", onComplete: () => { modal.hidden = true; } });
  };

  $("#btnRsvp").addEventListener("click", open);
  $("#rsvpClose").addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });

  $$("[data-rsvp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const yes = btn.dataset.rsvp === "yes";
      try { localStorage.setItem("graduation-rsvp", yes ? "yes" : "no"); } catch {}
      gsap.to(".modal__choices", { opacity: 0.25, duration: 0.5, ease: "power2.out" });
      confirm.textContent = "Your response has been received.";
      gsap.fromTo(confirm, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power2.out" });
      $("#inviteNote").textContent = yes ? "We can't wait to see you there." : "You'll be missed — thank you for letting us know.";
    });
  });
}

/* ============================================================
   Boot
   ============================================================ */
function init() {
  initSmoothScroll();
  initSoundToggle();
  initContent();
  initIntro();
  initDiploma();
}

document.addEventListener("DOMContentLoaded", init);
