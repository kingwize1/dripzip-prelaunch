/**
 * @file `prelaunch` step — DripZip Direct-to-Consumer Pre-Launch Page built on
 * the 12-page launch plan: benefit-led hero, 3 side-by-side CTAs (Join Launch
 * List, Reserve Early $79 vs $149, Reserve Bundle $239 vs $349), interactive
 * 6-image real-product gallery, captioned MP4 demo videos, modular mechanism
 * breakdown, honest operating boundaries, Spring 2027 roadmap, and FAQ.
 */

import { el } from "../dom.js";

const HERO_COMMERCIAL = {
  src: "./assets/videos/dripzip-commercial-9x16.mp4",
  poster: "./assets/videos/dripzip-commercial-9x16-poster.jpg",
  tag: "OFFICIAL 14S CAMPAIGN FILM · 9:16",
  caption: "14-second DripZip launch commercial featuring the real DripZip bottle with original cinematic score & sound design. Tap Sound On to listen.",
};

const GALLERY_ITEMS = [
  {
    src: "./assets/images/hero-bottle.jpg",
    thumbLabel: "Hero Bottle",
    tag: "CORE VESSEL · REAL PROTOTYPE VISUAL",
    caption: "Sculpted sand-matte body, contoured espresso grip panels, glowing aqua collar ring, terracotta carry strap, and flush USB-C base port.",
  },
  {
    src: "./assets/images/thermal-pads.jpg",
    thumbLabel: "Warm & Chill",
    tag: "THERMAL BUNDLE · WARM & CHILL DOCKS",
    caption: "Dedicated USB-C WARM (amber ring) and active-fan CHILL (heatsink + cyan ring) modular base pads included in the $239 Complete Bundle.",
  },
  {
    src: "./assets/images/modular-system.jpg",
    thumbLabel: "Full System",
    tag: "MODULAR ARCHITECTURE · TWIST-LOCK SYSTEM",
    caption: "Carabiner-ready carry bottle, UV-C cleaning cap, exchangeable pleated filter cartridge, and wide-mouth daily cleaning access.",
  },
  {
    src: "./assets/images/editorial-poster.jpg",
    thumbLabel: "Editorial",
    tag: "ERGONOMICS & FORM FACTOR",
    caption: "Contoured thumb grip, vertical fluting, and restrained warm sandstone & espresso finishes built for commuter bags and workspaces.",
  },
  {
    src: "./assets/images/uvc-cap.png",
    thumbLabel: "UV-C Cap",
    tag: "CLOSE-UP · UV-C CLEANING CAP",
    caption: "Recessed underside UV-C LED emitter window, glowing aqua status collar, and tactile terracotta release latch.",
    contain: true,
  },
  {
    src: "./assets/images/filter-module.png",
    thumbLabel: "Filter Module",
    tag: "CLOSE-UP · EXCHANGEABLE PLEATED FILTER",
    caption: "Twist-lock replaceable pleated filter cartridge with clear aqua viewing window so you always know when to swap.",
    contain: true,
  },
];

const VIDEO_REELS = [
  {
    id: "design",
    tab: "01 · Design & Ergonomics",
    concept: "Everyday Routine & Form Factor Demo",
    src: "./assets/videos/01-design-ergonomics-demo.mp4",
    poster: "./assets/videos/01-design-ergonomics-demo-poster.jpg",
    caption: "Real DripZip prototype visuals showing sculpted grip ergonomics, terracotta carry loop, cup-holder silhouette, and USB-C base integration. Understandable with sound off.",
  },
  {
    id: "mechanism",
    tab: "02 · How It Works",
    concept: "Modular Mechanism Explainer",
    src: "./assets/videos/02-mechanism-explainer.mp4",
    poster: "./assets/videos/02-mechanism-explainer-poster.jpg",
    caption: "Close-up walkthrough of the recessed UV-C LED cleaning cap and twist-lock exchangeable pleated filter window — plus transparent care limits.",
  },
  {
    id: "bundle",
    tab: "03 · Warm & Chill Bundle",
    concept: "Complete Thermal Bundle Reveal",
    src: "./assets/videos/03-thermal-bundle-showcase.mp4",
    poster: "./assets/videos/03-thermal-bundle-showcase-poster.jpg",
    caption: "Inside the $239 Complete Bundle ($349 retail): two DripZip bottles, two exchangeable filters, and both USB-C WARM and active-fan CHILL pads.",
  },
];

function buildActionDock(ctrl, variant = "hero") {
  const isFinal = variant === "final";
  return el("div", { class: `dz-cta-dock${isFinal ? " dz-cta-dock-final" : ""}` }, [
    el(
      "button",
      {
        type: "button",
        class: "dz-cta-btn dz-cta-waitlist",
        onclick: () => ctrl.startFlow("waitlist", "waitlist_priority"),
      },
      [
        el("span", { class: "dz-cta-eyebrow", text: "FREE · SPRING 2027 UPDATES" }),
        el("span", { class: "dz-cta-main", text: "Join Launch List" }),
        el("span", { class: "dz-cta-sub", text: "Release alerts & production timeline" }),
      ],
    ),
    el(
      "button",
      {
        type: "button",
        class: "dz-cta-btn dz-cta-single",
        onclick: () => ctrl.startFlow("single", "q_routine"),
      },
      [
        el("span", { class: "dz-cta-eyebrow", text: "EARLY ACCESS · SAVE $70" }),
        el("span", { class: "dz-cta-main" }, [
          el("span", { text: "Reserve Early · " }),
          el("strong", { class: "dz-price-now", text: "$79" }),
          el("s", { class: "dz-price-was", text: "$149" }),
        ]),
        el("span", { class: "dz-cta-sub", text: "1 Bottle + UV-C Cap · Smart Quiz →" }),
      ],
    ),
    el(
      "button",
      {
        type: "button",
        class: "dz-cta-btn dz-cta-bundle",
        onclick: () => ctrl.startFlow("bundle", "q_routine"),
      },
      [
        el("span", { class: "dz-cta-badge", text: "MOST POPULAR · SAVE $110" }),
        el("span", { class: "dz-cta-main" }, [
          el("span", { text: "Reserve Bundle · " }),
          el("strong", { class: "dz-price-now", text: "$239" }),
          el("s", { class: "dz-price-was", text: "$349" }),
        ]),
        el("span", { class: "dz-cta-sub", text: "2 Bottles · 2 Filters · Warm & Chill Pads →" }),
      ],
    ),
  ]);
}

export function renderPrelaunch(step, ctrl) {
  const page = el("div", { class: "dz-prelaunch" });

  /* ---------- 1. Sticky Navigation Bar ---------- */
  const nav = el("header", { class: "dz-nav" }, [
    el("div", { class: "dz-nav-inner" }, [
      el("a", { class: "dz-nav-brand", href: "#top", "aria-label": "DripZip Home" }, [
        el("img", { src: "./assets/brand/dripzip-logo.svg", alt: "DripZip", class: "dz-nav-logo" }),
      ]),
      el("nav", { class: "dz-nav-links", "aria-label": "Page sections" }, [
        el("a", { href: "#proof", text: "Design" }),
        el("a", { href: "#videos", text: "Demo Videos" }),
        el("a", { href: "#mechanism", text: "How It Works" }),
        el("a", { href: "#offers", text: "Early Access" }),
        el("a", { href: "#roadmap", text: "Spring 2027" }),
        el("a", { href: "#faq", text: "FAQ" }),
      ]),
      el("div", { class: "dz-nav-actions" }, [
        el("button", {
          type: "button",
          class: "dz-nav-ghost",
          text: "Join List",
          onclick: () => ctrl.startFlow("waitlist", "waitlist_priority"),
        }),
        el("button", {
          type: "button",
          class: "dz-nav-primary",
          text: "Reserve $79",
          onclick: () => ctrl.startFlow("single", "q_routine"),
        }),
      ]),
    ]),
  ]);

  /* ---------- 2. Hero Section + 14s 9:16 Hero Commercial + Interactive Gallery + 3 CTAs ---------- */
  const heroVideo = el("video", {
    src: HERO_COMMERCIAL.src,
    poster: HERO_COMMERCIAL.poster,
    class: "dz-hero-video",
    autoplay: true,
    muted: true,
    loop: true,
    playsinline: true,
    controls: true,
    preload: "auto",
  });
  // Ensure muted attribute is strictly set for reliable autoplay across mobile/desktop browsers
  heroVideo.muted = true;

  const soundToggleBtn = el("button", {
    type: "button",
    class: "dz-sound-btn",
    text: "🔇 Tap For Sound",
    "aria-label": "Toggle commercial audio",
    onclick: () => {
      heroVideo.muted = !heroVideo.muted;
      if (!heroVideo.muted && heroVideo.paused) {
        void heroVideo.play().catch(() => {});
      }
      soundToggleBtn.textContent = heroVideo.muted ? "🔇 Tap For Sound" : "🔊 Sound On";
      soundToggleBtn.classList.toggle("is-unmuted", !heroVideo.muted);
    },
  });

  const heroMainImg = el("img", {
    src: GALLERY_ITEMS[0].src,
    alt: GALLERY_ITEMS[0].caption,
    class: "dz-gallery-img is-hidden",
    loading: "eager",
  });
  const heroImgTag = el("span", { class: "dz-gallery-tag", text: HERO_COMMERCIAL.tag });
  const heroImgCap = el("p", { class: "dz-gallery-cap", text: HERO_COMMERCIAL.caption });
  const galleryStage = el("div", { class: "dz-gallery-stage is-commercial" }, [
    heroImgTag,
    soundToggleBtn,
    heroVideo,
    heroMainImg,
    el("div", { class: "dz-gallery-caption-bar" }, [heroImgCap]),
  ]);

  const thumbButtons = [];

  function showCommercial() {
    galleryStage.classList.add("is-commercial");
    heroVideo.classList.remove("is-hidden");
    soundToggleBtn.classList.remove("is-hidden");
    heroMainImg.classList.add("is-hidden");
    heroImgTag.textContent = HERO_COMMERCIAL.tag;
    heroImgCap.textContent = HERO_COMMERCIAL.caption;
    void heroVideo.play().catch(() => {});
    thumbButtons.forEach((b, i) => {
      b.classList.toggle("is-active", i === 0);
      b.setAttribute("aria-selected", i === 0 ? "true" : "false");
    });
  }

  function setGallery(idx) {
    const item = GALLERY_ITEMS[idx];
    galleryStage.classList.remove("is-commercial");
    heroVideo.pause();
    heroVideo.classList.add("is-hidden");
    soundToggleBtn.classList.add("is-hidden");
    heroMainImg.classList.remove("is-hidden");
    heroMainImg.src = item.src;
    heroMainImg.alt = item.caption;
    heroMainImg.classList.toggle("is-contain", Boolean(item.contain));
    heroImgTag.textContent = item.tag;
    heroImgCap.textContent = item.caption;
    thumbButtons.forEach((b, i) => {
      b.classList.toggle("is-active", i === idx + 1);
      b.setAttribute("aria-selected", i === idx + 1 ? "true" : "false");
    });
  }

  const filmThumb = el(
    "button",
    {
      type: "button",
      class: "dz-thumb dz-thumb-film is-active",
      role: "tab",
      "aria-selected": "true",
      onclick: () => showCommercial(),
    },
    [
      el("img", { src: HERO_COMMERCIAL.poster, alt: "14s Campaign Film", loading: "eager" }),
      el("span", { text: "▶ 14s Film" }),
    ],
  );
  thumbButtons.push(filmThumb);

  const thumbStrip = el(
    "div",
    { class: "dz-gallery-thumbs dz-gallery-thumbs-7", role: "tablist", "aria-label": "Hero commercial and product mockup angles" },
    [
      filmThumb,
      ...GALLERY_ITEMS.map((item, idx) => {
        const btn = el(
          "button",
          {
            type: "button",
            class: "dz-thumb",
            role: "tab",
            "aria-selected": "false",
            onclick: () => setGallery(idx),
          },
          [
            el("img", { src: item.src, alt: item.thumbLabel, loading: "lazy" }),
            el("span", { text: item.thumbLabel }),
          ],
        );
        thumbButtons.push(btn);
        return btn;
      }),
    ],
  );

  const heroSection = el("section", { id: "top", class: "dz-hero" }, [
    el("div", { class: "dz-container dz-hero-grid" }, [
      el("div", { class: "dz-hero-copy" }, [
        el("div", { class: "dz-status-pill" }, [
          el("span", { class: "dz-pulse-dot", "aria-hidden": "true" }),
          el("span", { text: "PRE-LAUNCH · RELEASING SPRING 2027 · BATCH #1 EARLY ACCESS" }),
        ]),
        el("h1", {
          class: "dz-hero-title",
          text: "Fresh, Temperature-Ready Hydration Built For Every Commute & Trip.",
        }),
        el("p", {
          class: "dz-hero-sub",
          text: "For design-conscious commuters, professionals, and frequent travelers, DripZip pairs a sculpted ergonomic bottle with a UV-C cleaning cap, exchangeable pleated filter, and modular USB-C Warm & Chill base docks.",
        }),
        buildActionDock(ctrl, "hero"),
        el("div", { class: "dz-hero-trust" }, [
          el("span", { text: "✓ Batch #1 Delivery: Spring 2027" }),
          el("span", { text: "✓ 100% Refundable Before Shipping" }),
          el("span", { text: "✓ Secure Stripe Checkout" }),
          el("span", { text: "✓ No Forced Subscription" }),
        ]),
      ]),
      el("div", { class: "dz-hero-media" }, [galleryStage, thumbStrip]),
    ]),
  ]);

  /* ---------- 3. Three Proof Points (PDF Section 5.2) ---------- */
  const proofSection = el("section", { id: "proof", class: "dz-section dz-section-alt" }, [
    el("div", { class: "dz-container" }, [
      el("div", { class: "dz-sec-head" }, [
        el("span", { class: "dz-eyebrow", text: "WHY DRIPZIP · BUILT FOR REAL DAILY ROUTINES" }),
        el("h2", { class: "dz-sec-title", text: "One Core Bottle. Three Everyday Frustrations Solved." }),
        el("p", {
          class: "dz-sec-sub",
          text: "No gimmicks or cluttered gadgets — just thoughtful hardware engineered for cleaner care, better tasting water on the move, and reliable desk-to-commute temperature control.",
        }),
      ]),
      el("div", { class: "dz-proof-grid" }, [
        el("article", { class: "dz-proof-card" }, [
          el("div", { class: "dz-proof-num", text: "01" }),
          el("h3", { text: "Effortless Bottle Care" }),
          el("p", {
            text: "A recessed UV-C LED cap and wide-mouth twist-off opening help keep interior surfaces fresh between full washes — cutting down the stale odor common in everyday commuter bottles.",
          }),
        ]),
        el("article", { class: "dz-proof-card" }, [
          el("div", { class: "dz-proof-num", text: "02" }),
          el("h3", { text: "Visible Exchangeable Filtration" }),
          el("p", {
            text: "Snap in the pleated filter cartridge with an aqua-tinted viewing window so you can visually check your cartridge and swap it cleanly in seconds when traveling.",
          }),
        ]),
        el("article", { class: "dz-proof-card" }, [
          el("div", { class: "dz-proof-num", text: "03" }),
          el("h3", { text: "Modular WARM & CHILL Pads" }),
          el("p", {
            text: "Instead of carrying heavy electronics in the bottle wall, dock onto dedicated USB-C heating or active-fan cooling pads at your desk or hotel nightstand.",
          }),
        ]),
      ]),
    ]),
  ]);

  /* ---------- 4. Suggested Marketing & Product Demo Videos (PDF Section 4) ---------- */
  const videoEl = el("video", {
    class: "dz-video-player",
    src: VIDEO_REELS[0].src,
    poster: VIDEO_REELS[0].poster,
    controls: true,
    playsinline: true,
    preload: "metadata",
  });
  const videoConceptLabel = el("span", { class: "dz-video-concept", text: VIDEO_REELS[0].concept });
  const videoCaptionP = el("p", { class: "dz-video-caption", text: VIDEO_REELS[0].caption });
  const videoTabBtns = [];

  function switchVideo(idx) {
    const reel = VIDEO_REELS[idx];
    videoEl.pause();
    videoEl.src = reel.src;
    videoEl.poster = reel.poster;
    videoEl.load();
    videoConceptLabel.textContent = reel.concept;
    videoCaptionP.textContent = reel.caption;
    videoTabBtns.forEach((b, i) => b.classList.toggle("is-active", i === idx));
  }

  const videoSection = el("section", { id: "videos", class: "dz-section dz-section-dark" }, [
    el("div", { class: "dz-container" }, [
      el("div", { class: "dz-sec-head dz-sec-head-dark" }, [
        el("span", { class: "dz-eyebrow dz-eyebrow-aqua", text: "PRODUCT DEMONSTRATIONS · CAPTIONED FOR SOUND-OFF VIEWING" }),
        el("h2", { class: "dz-sec-title", text: "See The Real Form Factor & Modular System In Motion" }),
        el("p", {
          class: "dz-sec-sub",
          text: "Built directly from our real DripZip design mockups — every reel is captioned for silent viewing across mobile, social, and desktop.",
        }),
      ]),
      el(
        "div",
        { class: "dz-video-tabs", role: "tablist" },
        VIDEO_REELS.map((reel, idx) => {
          const btn = el("button", {
            type: "button",
            class: `dz-video-tab${idx === 0 ? " is-active" : ""}`,
            text: reel.tab,
            onclick: () => switchVideo(idx),
          });
          videoTabBtns.push(btn);
          return btn;
        }),
      ),
      el("div", { class: "dz-video-stage" }, [
        videoEl,
        el("div", { class: "dz-video-meta" }, [
          el("div", {}, [videoConceptLabel, videoCaptionP]),
          el("button", {
            type: "button",
            class: "dz-video-cta",
            text: "Take 45s Fit Quiz & Reserve →",
            onclick: () => ctrl.startFlow("bundle", "q_routine"),
          }),
        ]),
      ]),
    ]),
  ]);

  /* ---------- 5. How Each Module Works + Honest Limitations (PDF Section 3 & 10) ---------- */
  const mechanismSection = el("section", { id: "mechanism", class: "dz-section" }, [
    el("div", { class: "dz-container" }, [
      el("div", { class: "dz-sec-head" }, [
        el("span", { class: "dz-eyebrow", text: "HOW IT WORKS · MODULAR HARDWARE ARCHITECTURE" }),
        el("h2", { class: "dz-sec-title", text: "Engineered Module By Module. Transparent On Every Claim." }),
        el("p", {
          class: "dz-sec-sub",
          text: "Start with the core bottle and add only the modules your routine actually uses.",
        }),
      ]),
      el("div", { class: "dz-mod-grid" }, [
        el("article", { class: "dz-mod-card" }, [
          el("div", { class: "dz-mod-img-wrap dz-mod-img-light" }, [
            el("img", { src: "./assets/images/uvc-cap.png", alt: "DripZip UV-C Smart Cleaning Cap", loading: "lazy" }),
          ]),
          el("div", { class: "dz-mod-body" }, [
            el("span", { class: "dz-mod-tag", text: "INCLUDED WITH EVERY BOTTLE" }),
            el("h3", { text: "UV-C Smart Cleaning Cap" }),
            el("p", {
              text: "Press the recessed top button to run an interior UV-C LED cleaning cycle. The glacier-aqua collar pulses while active and shuts off automatically when complete.",
            }),
            el("ul", { class: "dz-mod-specs" }, [
              el("li", { text: "Recessed underside UV-C LED optical window" }),
              el("li", { text: "USB-C rechargeable · tactile terracotta release latch" }),
              el("li", { text: "Routine soap-and-water rinsing still recommended" }),
            ]),
          ]),
        ]),
        el("article", { class: "dz-mod-card" }, [
          el("div", { class: "dz-mod-img-wrap dz-mod-img-light" }, [
            el("img", { src: "./assets/images/filter-module.png", alt: "DripZip Exchangeable Pleated Filter Module", loading: "lazy" }),
          ]),
          el("div", { class: "dz-mod-body" }, [
            el("span", { class: "dz-mod-tag dz-mod-tag-terra", text: "2× INCLUDED IN COMPLETE BUNDLE" }),
            el("h3", { text: "Exchangeable Pleated Filter" }),
            el("p", {
              text: "Twist-locks cleanly into the modular assembly to improve taste and catch everyday municipal tap sediment while commuting or traveling.",
            }),
            el("ul", { class: "dz-mod-specs" }, [
              el("li", { text: "Clear aqua inspection window for zero-guesswork swaps" }),
              el("li", { text: "One-press terracotta latch for fast cartridge replacement" }),
              el("li", { text: "One-time replacement packs — never a forced subscription" }),
            ]),
          ]),
        ]),
        el("article", { class: "dz-mod-card" }, [
          el("div", { class: "dz-mod-img-wrap" }, [
            el("img", { src: "./assets/images/thermal-pads.jpg", alt: "DripZip WARM and CHILL Thermal Pads", loading: "lazy" }),
          ]),
          el("div", { class: "dz-mod-body" }, [
            el("span", { class: "dz-mod-tag dz-mod-tag-amber", text: "INCLUDED IN COMPLETE BUNDLE" }),
            el("h3", { text: "WARM & CHILL Thermal Pads" }),
            el("p", {
              text: "Two dedicated USB-C modular bases: the WARM dock keeps morning drinks cozy with an amber ring; the CHILL dock uses an aluminum heatsink & quiet micro-fan to chill on your desk.",
            }),
            el("ul", { class: "dz-mod-specs" }, [
              el("li", { text: "Dedicated WARM heating dock + CHILL active cooling dock" }),
              el("li", { text: "USB-C powered · twist-register alignment collar" }),
              el("li", { text: "Currently completing thermal & safety validation for Spring 2027" }),
            ]),
          ]),
        ]),
      ]),

      /* Honest Proof & Operating Boundaries Callout (PDF Section 10 Compliance) */
      el("div", { class: "dz-honest-box" }, [
        el("div", { class: "dz-honest-icon", text: "🛡️" }),
        el("div", { class: "dz-honest-content" }, [
          el("h3", { text: "Transparent Pre-Production Status & Operating Boundaries" }),
          el("p", {
            text: "DripZip is currently in final engineering, battery safety, and durability testing ahead of our Spring 2027 release. The UV-C cap and exchangeable filter module are designed strictly to support bottle freshness and improve potable/municipal drinking water taste — DripZip does NOT claim to sterilize raw, untreated, or biologically unsafe wilderness water. Final verified dimensions, battery runtime, and test reports will be shared openly with every Launch List member and Early Access backer before shipment.",
          }),
        ]),
      ]),
    ]),
  ]);

  /* ---------- 6. Side-by-Side Offers & What's Included (PDF Section 5.5 & 6) ---------- */
  const offersSection = el("section", { id: "offers", class: "dz-section dz-section-alt" }, [
    el("div", { class: "dz-container" }, [
      el("div", { class: "dz-sec-head" }, [
        el("span", { class: "dz-eyebrow", text: "SPRING 2027 PRE-LAUNCH · CHOOSE YOUR ACCESS TIER" }),
        el("h2", { class: "dz-sec-title", text: "Follow The Build Free — Or Lock Early Access Pricing Today" }),
        el("p", {
          class: "dz-sec-sub",
          text: "Early Access prices are temporary pre-production discounts off planned Spring 2027 MSRP ($149 Single / $349 Bundle). Every reservation is 100% refundable anytime prior to shipment.",
        }),
      ]),
      el("div", { class: "dz-offer-grid" }, [
        /* Tier 1: Launch List */
        el("div", { class: "dz-offer-card" }, [
          el("span", { class: "dz-offer-pill", text: "STAY INFORMED" }),
          el("h3", { class: "dz-offer-name", text: "Spring 2027 Launch List" }),
          el("div", { class: "dz-offer-price-row" }, [
            el("span", { class: "dz-offer-price", text: "Free" }),
            el("span", { class: "dz-offer-note", text: "No card required" }),
          ]),
          el("p", {
            class: "dz-offer-desc",
            text: "Get behind-the-scenes engineering logs, lab test results, production timeline updates, and first notice when public pre-orders open.",
          }),
          el("ul", { class: "dz-offer-list" }, [
            el("li", { text: "✓ Production & tooling milestone emails (~2×/month)" }),
            el("li", { text: "✓ Prototype test & final spec sheet releases" }),
            el("li", { text: "✓ Early invitation to Spring 2027 public launch" }),
            el("li", { text: "✓ 1-click unsubscribe anytime · zero spam" }),
          ]),
          el("button", {
            type: "button",
            class: "dz-offer-btn dz-offer-btn-outline",
            text: "Join Launch List →",
            onclick: () => ctrl.startFlow("waitlist", "waitlist_priority"),
          }),
        ]),

        /* Tier 2: Early Access Single ($79 vs $149) */
        el("div", { class: "dz-offer-card" }, [
          el("span", { class: "dz-offer-pill dz-offer-pill-aqua", text: "SAVE $70 · 47% OFF MSRP" }),
          el("h3", { class: "dz-offer-name", text: "Early Access Single Bottle" }),
          el("div", { class: "dz-offer-price-row" }, [
            el("span", { class: "dz-offer-price", text: "$79" }),
            el("s", { class: "dz-offer-msrp", text: "$149" }),
            el("span", { class: "dz-offer-note", text: "Planned Retail" }),
          ]),
          el("p", {
            class: "dz-offer-desc",
            text: "Our core daily-driver bottle engineered for commuters and travelers — locked at Early Access pricing for Batch #1 Spring 2027 delivery.",
          }),
          el("ul", { class: "dz-offer-list" }, [
            el("li", { text: "✓ 1× DripZip Ergonomic Modular Bottle" }),
            el("li", { text: "✓ 1× UV-C Smart Cleaning Cap + USB-C Cable" }),
            el("li", { text: "✓ Priority Batch #1 Spring 2027 Fulfillment" }),
            el("li", { text: "✓ Automatic Production Timeline Email Updates" }),
            el("li", { class: "is-muted", text: "— Exchangeable filters & Warm/Chill pads not included" }),
          ]),
          el("button", {
            type: "button",
            class: "dz-offer-btn dz-offer-btn-dark",
            text: "Reserve Early ($79) →",
            onclick: () => ctrl.startFlow("single", "q_routine"),
          }),
        ]),

        /* Tier 3: Complete Bundle ($239 vs $349) */
        el("div", { class: "dz-offer-card dz-offer-card-featured" }, [
          el("span", { class: "dz-offer-pill dz-offer-pill-terra", text: "BEST VALUE · SAVE $110" }),
          el("h3", { class: "dz-offer-name", text: "Complete Thermal & Filter Bundle" }),
          el("div", { class: "dz-offer-price-row" }, [
            el("span", { class: "dz-offer-price", text: "$239" }),
            el("s", { class: "dz-offer-msrp", text: "$349" }),
            el("span", { class: "dz-offer-note", text: "Planned Retail" }),
          ]),
          el("p", {
            class: "dz-offer-desc",
            text: "The complete DripZip ecosystem for couples, households, or home + office — with both modular thermal pads and exchangeable filters included.",
          }),
          el("ul", { class: "dz-offer-list" }, [
            el("li", { text: "✓ 2× DripZip Ergonomic Modular Bottles + 2× UV-C Caps" }),
            el("li", { text: "✓ 2× Exchangeable Pleated Filter Modules" }),
            el("li", { text: "✓ 1× USB-C WARM Heating Pad + 1× CHILL Cooling Pad" }),
            el("li", { text: "✓ Priority Batch #1 Spring 2027 Fulfillment" }),
            el("li", { text: "✓ Automatic Production Timeline Email Updates" }),
          ]),
          el("button", {
            type: "button",
            class: "dz-offer-btn dz-offer-btn-terra",
            text: "Reserve Bundle ($239) →",
            onclick: () => ctrl.startFlow("bundle", "q_routine"),
          }),
        ]),
      ]),
    ]),
  ]);

  /* ---------- 7. Production Timeline to Spring 2027 ---------- */
  const roadmapSection = el("section", { id: "roadmap", class: "dz-section" }, [
    el("div", { class: "dz-container" }, [
      el("div", { class: "dz-sec-head" }, [
        el("span", { class: "dz-eyebrow", text: "TRANSPARENT BUILD SCHEDULE · EMAIL UPDATES INCLUDED" }),
        el("h2", { class: "dz-sec-title", text: "Road To Spring 2027 Release" }),
        el("p", {
          class: "dz-sec-sub",
          text: "Everyone on the Launch List and every Early Access backer receives direct milestone reports as DripZip moves from validation to your doorstep.",
        }),
      ]),
      el("div", { class: "dz-roadmap-grid" }, [
        roadmapCard("Q4 2026", "Engineering & Safety Validation", "Completing UV-C optical durability, filter flow validation, and WARM/CHILL thermal battery safety certification.", true),
        roadmapCard("Q1 2027", "Production Tooling & Pilot Run", "Finalizing sandstone & espresso surface finishes, leak-seal testing, and small-batch pilot units with waitlist testers.", false),
        roadmapCard("Early Spring 2027", "Batch #1 Quality Assurance", "Full assembly of Batch #1 bottles, exchangeable filter cartridges, and USB-C thermal pads with final address confirmation.", false),
        roadmapCard("Spring 2027", "Early Access Delivery & Public Launch", "Batch #1 Early Access reservations ($79 Single & $239 Bundle) ship first ahead of full retail pricing ($149 / $349).", false),
      ]),
    ]),
  ]);

  /* ---------- 8. Comparison + Honest FAQ (PDF Section 5.9) ---------- */
  const faqItems = [
    {
      q: "When does DripZip ship?",
      a: "Target release and Batch #1 Early Access fulfillment is Spring 2027. Both Launch List subscribers and Early Access reservation holders receive transparent milestone email updates throughout engineering, tooling, and pre-shipment QA.",
    },
    {
      q: "What is included in the $79 Early Access vs. the $239 Bundle?",
      a: "The $79 Early Access reservation (vs. $149 planned retail) includes 1 DripZip Bottle, 1 UV-C Smart Cleaning Cap, and a USB-C charging cable. The $239 Complete Bundle (vs. $349 planned retail) includes 2 DripZip Bottles, 2 UV-C Caps, 2 Exchangeable Pleated Filter Modules, and both the WARM heating pad and CHILL cooling pad.",
    },
    {
      q: "Is my Early Access payment refundable if my plans change?",
      a: "Yes. Early Access reservations are 100% refundable anytime prior to your Batch #1 shipment date — no restocking fees or hoops. Before shipping in Spring 2027, we will also email you to re-confirm your shipping address.",
    },
    {
      q: "Does DripZip purify untreated river or lake water?",
      a: "No. DripZip is designed for potable/municipal tap water and everyday commuter or travel hydration. The UV-C cap helps keep interior bottle surfaces fresh between washes, and the pleated filter improves everyday taste and catches routine sediment. It is not a medical device or wilderness sterilizer.",
    },
    {
      q: "Do I have to sign up for a filter subscription?",
      a: "Never. Exchangeable filter refills will be available as straightforward one-time purchases when you need them. We never preselect add-ons or attach hidden recurring charges to checkout.",
    },
    {
      q: "How are payments processed?",
      a: "All Early Access reservations are processed directly through Stripe Checkout with encrypted card and wallet support. DripZip never sees or stores your payment card details.",
    },
  ];

  const faqSection = el("section", { id: "faq", class: "dz-section dz-section-alt" }, [
    el("div", { class: "dz-container dz-faq-layout" }, [
      el("div", { class: "dz-compare-wrap" }, [
        el("span", { class: "dz-eyebrow", text: "HONEST COMPARISON" }),
        el("h2", { class: "dz-sec-title-left", text: "Conventional Bottles vs. DripZip" }),
        el("div", { class: "dz-compare-grid" }, [
          el("div", { class: "dz-compare-col dz-compare-old" }, [
            el("h3", { text: "Typical Insulated Bottle" }),
            el("ul", {}, [
              el("li", { text: "✕ Narrow necks & gaskets trap odors between washes" }),
              el("li", { text: "✕ Passive insulation only — cannot actively warm or chill" }),
              el("li", { text: "✕ No modular filter option for unfamiliar travel tap water" }),
              el("li", { text: "✕ Generic cylindrical shells that slip or rattle in transit" }),
            ]),
          ]),
          el("div", { class: "dz-compare-col dz-compare-new" }, [
            el("h3", { text: "DripZip Modular System" }),
            el("ul", {}, [
              el("li", { text: "✓ Recessed UV-C cap + wide mouth simplify daily freshness" }),
              el("li", { text: "✓ Optional USB-C WARM & CHILL pads keep weight off the bottle" }),
              el("li", { text: "✓ Twist-lock pleated filter with clear aqua inspection window" }),
              el("li", { text: "✓ Sculpted sandstone & espresso grip built for daily carry" }),
            ]),
          ]),
        ]),
      ]),
      el("div", { class: "dz-faq-wrap" }, [
        el("span", { class: "dz-eyebrow", text: "COMMON QUESTIONS" }),
        el("h2", { class: "dz-sec-title-left", text: "Answers Before You Reserve" }),
        el(
          "div",
          { class: "dz-faq-list" },
          faqItems.map((item) =>
            el("details", { class: "dz-faq-item" }, [
              el("summary", { text: item.q }),
              el("p", { text: item.a }),
            ]),
          ),
        ),
      ]),
    ]),
  ]);

  /* ---------- 9. Standalone Brand Identity Showcase ---------- */
  const brandSection = el("section", { class: "dz-section dz-brand-band" }, [
    el("div", { class: "dz-container dz-brand-grid" }, [
      el("div", { class: "dz-brand-card" }, [
        el("img", {
          src: "./assets/brand/dripzip-logo-studio.png",
          alt: "DripZip Standalone Brand Logo",
          class: "dz-brand-studio-img",
          loading: "lazy",
        }),
      ]),
      el("div", { class: "dz-brand-copy" }, [
        el("span", { class: "dz-eyebrow", text: "STANDALONE BRAND IDENTITY" }),
        el("h2", { class: "dz-sec-title-left", text: "Designed Around The Interlocking Droplet Mark" }),
        el("p", {
          text: "The standalone DripZip identity fuses a clean geometric droplet with a stepped modular zip-seam — inspired directly by our twist-lock filter window, glacier-aqua LED ring, and warm sandstone & espresso industrial finishes.",
        }),
        el("div", { class: "dz-swatches" }, [
          swatch("#2B1D16", "Espresso"),
          swatch("#E5D3B8", "Sandstone"),
          swatch("#D9582F", "Terracotta"),
          swatch("#52C5CF", "Glacier Aqua"),
          swatch("#8DA894", "Sage Mist"),
        ]),
      ]),
    ]),
  ]);

  /* ---------- 10. Final 3-Button CTA Band & Footer ---------- */
  const finalCta = el("section", { class: "dz-final-cta" }, [
    el("div", { class: "dz-container dz-final-inner" }, [
      el("img", { src: "./assets/brand/dripzip-logo-light.svg", alt: "DripZip", class: "dz-final-logo" }),
      el("h2", { text: "Ready For Spring 2027? Join The List Or Lock Early Access Now." }),
      el("p", {
        text: "Take the 45-second DripZip Smart Fit Quiz to match your ideal Early Access configuration and save up to $110 off retail.",
      }),
      buildActionDock(ctrl, "final"),
    ]),
  ]);

  const footer = el("footer", { class: "dz-footer" }, [
    el("div", { class: "dz-container dz-footer-inner" }, [
      el("p", {
        text: "© 2026–2027 DripZip · Pre-Launch Showcase. Estimated Batch #1 Delivery: Spring 2027. All Early Access reservations are 100% refundable prior to shipment.",
      }),
      el("div", { class: "dz-footer-links" }, [
        el("a", { href: "#top", text: "Back to Top" }),
        el("a", { href: "#mechanism", text: "Operating Limits" }),
        el("a", { href: "#faq", text: "Refund & Shipping Policy" }),
      ]),
    ]),
  ]);

  page.append(
    nav,
    heroSection,
    proofSection,
    videoSection,
    mechanismSection,
    offersSection,
    roadmapSection,
    faqSection,
    brandSection,
    finalCta,
    footer,
  );

  return page;
}

function roadmapCard(phase, title, text, active) {
  return el("div", { class: `dz-roadmap-card${active ? " is-active" : ""}` }, [
    el("span", { class: "dz-roadmap-phase", text: phase }),
    el("h3", { text: title }),
    el("p", { text }),
  ]);
}

function swatch(hex, name) {
  return el("div", { class: "dz-swatch" }, [
    el("span", { class: "dz-swatch-dot", style: { background: hex } }),
    el("span", { class: "dz-swatch-name", text: name }),
    el("code", { class: "dz-swatch-hex", text: hex }),
  ]);
}
