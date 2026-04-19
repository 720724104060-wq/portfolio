// Wait for DOM to load
document.addEventListener("DOMContentLoaded", () => {

    // --------------------------------------------------------
    // LUXURY BRAND REVEAL LOADER
    // Runs as the very first thing — hero entrance is deferred
    // until the loader exits cleanly.
    // --------------------------------------------------------
    const luxuryLoader = document.getElementById('luxury-loader');
    window.__luxuryLoaderActive = !!luxuryLoader;   // flag read by hero entrance

    if (luxuryLoader) {
        // Prevent page scroll during loader
        document.body.style.overflow = 'hidden';

        const ldrFill    = document.getElementById('ldr-line-fill');
        const ldrEyebrow = luxuryLoader.querySelector('.ldr-eyebrow');
        const ldrName    = luxuryLoader.querySelector('.ldr-name');
        const ldrTagline = luxuryLoader.querySelector('.ldr-tagline');

        // Pin hero at invisible while loader is active
        gsap.set('#home', { opacity: 0 });

        // ── Phase 1: content reveal ──────────────────────────
        const ldrIn = gsap.timeline({
            onComplete: exitLoader
        });

        ldrIn
            // Eyebrow label drifts in from letter-spacing collapse
            .fromTo(ldrEyebrow,
                { opacity: 0, letterSpacing: '1em' },
                { opacity: 1, letterSpacing: '0.6em', duration: 1.0, ease: 'power3.out' },
                0.3
            )
            // Name rises + glows in
            .fromTo(ldrName,
                { opacity: 0, y: 28, filter: 'blur(8px)' },
                { opacity: 1, y: 0,  filter: 'blur(0px)', duration: 1.4, ease: 'power4.out' },
                0.6
            )
            // Tagline fades in
            .fromTo(ldrTagline,
                { opacity: 0 },
                { opacity: 1, duration: 0.9, ease: 'power2.out' },
                1.2
            )
            // Progress line extends left → right
            .fromTo(ldrFill,
                { width: '0%' },
                { width: '100%', duration: 1.6, ease: 'power2.inOut' },
                1.4
            )
            // Elegant pause before exit (0.8–1.2s as per cinematic spec)
            .to({}, { duration: 1.0 });

        // ── Phase 2: pure opacity dissolve ──────────────────
        // No scaling, no blur, no movement.
        // The entire loader fades as one uniform layer — cinematic, 60fps-locked.
        function exitLoader() {
            gsap.to(luxuryLoader, {
                opacity: 0,
                duration: 0.9,               // 0.8–1s as specified
                ease: 'power2.inOut',        // soft ease-in-out, no abrupt edges
                force3D: true,               // GPU-composited — guarantees 60fps
                onComplete: () => {
                    luxuryLoader.style.display = 'none';
                    document.body.style.overflow = '';
                    window.__luxuryLoaderActive = false;

                    // Hero fades in from black as one layer,
                    // then content animations begin mid-fade.
                    gsap.to('#home', {
                        opacity: 1,
                        duration: 0.9,
                        ease: 'power2.inOut',
                        force3D: true,
                        onStart: () => {
                            gsap.delayedCall(0.3, playHeroEntrance);
                        }
                    });
                }
            });
        }
    }

    // --------------------------------------------------------
    // 0. Live Clock — Top Left
    // --------------------------------------------------------
    const clockTimeEl = document.getElementById('clock-time');
    const clockDateEl = document.getElementById('clock-date');

    function updateClock() {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        if (clockTimeEl) clockTimeEl.textContent = `${hh}:${mm}:${ss}`;

        const days   = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
        const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
        const dayName   = days[now.getDay()];
        const monthName = months[now.getMonth()];
        const date      = String(now.getDate()).padStart(2, '0');
        const year      = now.getFullYear();
        if (clockDateEl) clockDateEl.textContent = `${dayName} ${date} ${monthName} ${year}`;
    }

    updateClock();
    setInterval(updateClock, 1000);

    // Show clock ONLY when the home section is visible
    const clockEl    = document.getElementById('live-clock');
    const homeSection = document.getElementById('home');

    if (clockEl && homeSection) {
        const clockObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        clockEl.classList.remove('live-clock--hidden');
                    } else {
                        clockEl.classList.add('live-clock--hidden');
                    }
                });
            },
            { threshold: 0.1 }
        );
        clockObserver.observe(homeSection);
    }

    // --------------------------------------------------------
    // 1. Lenis Smooth Scroll Setup
    // --------------------------------------------------------
    document.documentElement.style.scrollBehavior = 'auto';

    const lenis = new Lenis({
        duration: 1.35,                                // slightly longer for silkier deceleration
        easing: (t) => 1 - Math.pow(1 - t, 4),       // quartic ease-out — Apple-style deceleration curve
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.9,                          // slightly reduced so wheel doesn't feel jerky
        smoothTouch: false,
        touchMultiplier: 1.8,
        infinite: false,
        lerp: 0.075,                                  // 7.5% lerp per frame — buttery interpolation
    });

    // Expose globally so sequence.js can subscribe to scroll events
    window.__lenis = lenis;

    ScrollTrigger.config({
        limitCallbacks: true,
        ignoreMobileResize: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    // lagSmoothing(0) MUST come before ticker.add so GSAP never skips frames
    gsap.ticker.lagSmoothing(0);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });

    // Smooth Navigation via Lenis — with premium easing
    document.querySelectorAll('.nav-links a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            lenis.scrollTo(targetId, {
                duration: 1.6,
                easing: (t) => 1 - Math.pow(1 - t, 4),  // quartic — same as global for consistency
                offset: 0,
            });
        });
    });

    // --------------------------------------------------------
    // 1b. Scroll Progress Bar
    // --------------------------------------------------------
    const progressBar = document.getElementById('scroll-progress-bar');

    if (progressBar) {
        lenis.on('scroll', ({ progress }) => {
            progressBar.style.width = (progress * 100) + '%';
        });
    }


    // --------------------------------------------------------
    // 1f. Section shine / glow effect on scroll enter
    // --------------------------------------------------------
    const glowSections = document.querySelectorAll('section:not(#home)');

    const shineTriggers = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('section-shine');
            } else {
                entry.target.classList.remove('section-shine');
            }
        });
    }, { threshold: 0.15 });

    glowSections.forEach(s => shineTriggers.observe(s));

    // --------------------------------------------------------
    // 1g. Smooth anchor links — also close mobile nav
    // --------------------------------------------------------
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        if (anchor.closest('.nav-links')) return; // already handled above
        anchor.addEventListener('click', (e) => {
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                e.preventDefault();
                lenis.scrollTo(target, { offset: 0, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
            }
        });
    });

    // --------------------------------------------------------
    // 1c. Parallax Ambient Blobs + is-scrolling class management
    // --------------------------------------------------------
    const blob1 = document.getElementById('parallax-blob-1');
    const blob2 = document.getElementById('parallax-blob-2');

    // rAF gate — blob style mutations happen at most once per frame
    let lastBlobPct    = -1;
    let blobRafPending = false;
    let currentBlobPct = 0;

    function applyBlobPositions() {
        if (blob1) blob1.style.transform = `translate(${currentBlobPct * 80}px, ${currentBlobPct * 120}px)`;
        if (blob2) blob2.style.transform = `translate(${-currentBlobPct * 60}px, ${-currentBlobPct * 100}px)`;
        blobRafPending = false;
    }

    // is-scrolling timer — removes class ~120ms after scroll stops
    let scrollEndTimer = null;

    lenis.on('scroll', ({ scroll, limit }) => {
        // Activate scroll-time CSS optimisations (backdrop-filter override etc.)
        document.body.classList.add('is-scrolling');
        clearTimeout(scrollEndTimer);
        scrollEndTimer = setTimeout(() => document.body.classList.remove('is-scrolling'), 120);

        // Throttled blob parallax
        const pct = scroll / limit;
        if (Math.abs(pct - lastBlobPct) < 0.002) return;
        lastBlobPct    = pct;
        currentBlobPct = pct;
        if (!blobRafPending) {
            blobRafPending = true;
            requestAnimationFrame(applyBlobPositions);
        }
    });

    // --------------------------------------------------------
    // Glass Pill Nav Indicator
    // --------------------------------------------------------
    const navLinks  = document.querySelector('.nav-links');
    const navAnchors = navLinks ? navLinks.querySelectorAll('a') : [];

    if (navLinks && navAnchors.length) {
        const pill = document.createElement('div');
        pill.className = 'nav-pill';
        navLinks.prepend(pill);

        function movePillTo(anchor) {
            if (!anchor) { pill.style.opacity = '0'; return; }
            const linkRect = anchor.getBoundingClientRect();
            const wrapRect = navLinks.getBoundingClientRect();
            pill.style.left   = (linkRect.left - wrapRect.left) + 'px';
            pill.style.width  = linkRect.width + 'px';
            pill.style.top    = ((wrapRect.height - linkRect.height) / 2) + 'px';
            pill.style.height = linkRect.height + 'px';
            pill.style.opacity = '1';
        }

        const sections = document.querySelectorAll('section[id]');
        let activeAnchor = navAnchors[0];

        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id    = entry.target.id;
                    const match = navLinks.querySelector(`a[href="#${id}"]`);
                    if (match) {
                        navAnchors.forEach(a => a.classList.remove('nav-active'));
                        match.classList.add('nav-active');
                        activeAnchor = match;
                        movePillTo(match);
                    }
                }
            });
        }, { threshold: 0.4 });

        sections.forEach(sec => sectionObserver.observe(sec));

        navAnchors.forEach(anchor => {
            anchor.addEventListener('mouseenter', () => movePillTo(anchor));
            anchor.addEventListener('mouseleave', () => movePillTo(activeAnchor));
        });

        movePillTo(activeAnchor);
    }

    // --------------------------------------------------------
    // 2. Custom Cursor  (desktop only — skipped on touch devices)
    // --------------------------------------------------------
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    const cursorDot     = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    const hoverTargets  = document.querySelectorAll('.hover-target, a');

    if (!isTouchDevice) {
        let mouseX = 0, mouseY = 0, outlineX = 0, outlineY = 0;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top  = `${mouseY}px`;
        });

        const animateCursor = () => {
            let distX = mouseX - outlineX;
            let distY = mouseY - outlineY;
            outlineX += distX * 0.15;
            outlineY += distY * 0.15;
            cursorOutline.style.left = `${outlineX}px`;
            cursorOutline.style.top  = `${outlineY}px`;
            requestAnimationFrame(animateCursor);
        };
        animateCursor();

        hoverTargets.forEach(target => {
            target.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
            target.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
        });
    }

    // --------------------------------------------------------
    // 2b. Scroll Velocity Tracking — cursor stretch feedback
    //     (desktop only — skipped on touch devices)
    // --------------------------------------------------------
    if (!isTouchDevice) {
        let scrollVelocity = 0;
        let velRafId       = null;

        lenis.on('scroll', ({ velocity }) => {
            scrollVelocity = velocity || 0;

            // Stretch the cursor dot vertically proportional to scroll speed
            const stretch = Math.min(Math.abs(scrollVelocity) * 0.006, 1.6);
            const scaleX  = 1 - stretch * 0.18;
            const scaleY  = 1 + stretch * 0.55;
            if (cursorDot) cursorDot.style.transform = `translate(-50%, -50%) scaleX(${scaleX}) scaleY(${scaleY})`;

            // Slight directional tilt on the cursor outline
            const tilt = Math.sign(scrollVelocity) * Math.min(Math.abs(scrollVelocity) * 0.8, 12);
            if (cursorOutline) cursorOutline.style.transform = `translate(-50%, -50%) rotate(${tilt}deg)`;

            // Decay back to neutral 2 frames after scroll stops
            if (velRafId) cancelAnimationFrame(velRafId);
            velRafId = requestAnimationFrame(() => {
                velRafId = requestAnimationFrame(() => {
                    if (cursorDot)     cursorDot.style.transform     = 'translate(-50%, -50%) scaleX(1) scaleY(1)';
                    if (cursorOutline) cursorOutline.style.transform = 'translate(-50%, -50%) rotate(0deg)';
                });
            });
        });
    }


    // --------------------------------------------------------
    // 3. Simple Text Splitter
    // --------------------------------------------------------
    const splitTextElements = document.querySelectorAll('.split-text');
    splitTextElements.forEach(el => {
        const text = el.innerText;
        el.innerHTML = '';
        text.split('').forEach(char => {
            const span = document.createElement('span');
            span.className = 'char';
            span.innerText = char === ' ' ? '\u00A0' : char;
            el.appendChild(span);
        });
    });

    const splitTextLines = document.querySelectorAll('.split-text-lines');
    splitTextLines.forEach(el => {
        const text  = el.innerText;
        const words = text.split(' ');
        el.innerHTML = '';
        words.forEach(word => {
            const span    = document.createElement('span');
            span.className = 'word';
            span.innerText = word + ' ';
            el.appendChild(span);
        });
    });

    // --------------------------------------------------------
    // 4. GSAP Scroll Animations
    // --------------------------------------------------------
    gsap.registerPlugin(ScrollTrigger);

    // ── 4a. Hero entry — no re-appear animation ──
    // The hero section fades in as a whole via the loader exit.
    // No text sliding, no character stagger — everything simply appears in place.
    function playHeroEntrance() {
        // Ensure scroll indicator is at correct opacity in case GSAP left it hidden
        const scrollWrap = document.querySelector('.scroll-indicator-wrapper');
        if (scrollWrap) gsap.set(scrollWrap, { opacity: 0.7, y: 0 });
    }

    const introSection = document.getElementById('intro-sequence');
    if (introSection) {
        // Watch for the hero section entering the viewport (after sequence scroll)
        const heroEntryObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    playHeroEntrance();
                    heroEntryObserver.disconnect();
                }
            });
        }, { threshold: 0.3 });
        const heroSectionEl = document.getElementById('home');
        if (heroSectionEl) heroEntryObserver.observe(heroSectionEl);
    } else if (!window.__luxuryLoaderActive) {
        // No intro-sequence AND no loader active — play immediately
        playHeroEntrance();
    }
    // (If luxury loader is active, it calls playHeroEntrance() on exit)

    // ── 4a-ii. Hero Cinematic Zoom-Out on scroll ──
    // As the user scrolls into the About section, the hero content
    // subtly scales down and fades — like a cinematic push-back.
    const heroContent = document.querySelector('.hero-content');
    const heroSection = document.querySelector('#home');

    if (heroContent && heroSection) {
        gsap.to(heroContent, {
            scale: 0.72,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
                trigger: heroSection,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
            }
        });
    }


    // ── 4a-iii. Tools → Contact Cinematic Zoom-Out on scroll ──
    // Same cinematic push-back as Hero→About, applied to the Tools section.
    // As the user scrolls into Contact, the tools grid scales down + fades.
    const toolsContainer = document.querySelector('#tools .container');
    const toolsSection   = document.querySelector('#tools');

    if (toolsContainer && toolsSection) {
        gsap.to(toolsContainer, {
            scale: 0.76,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
                trigger: toolsSection,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
            }
        });
    }


    // ── 4b. Reusable reveal helper ──
    // Reveals a section wrapper then staggers its .reveal-child elements
    function revealSection(sectionSelector, childSelector, options = {}) {
        const {
            sectionStart   = 'top 82%',
            childStagger   = 0.15,
            childDelay     = 0.15,
            duration       = 0.85,
            ease           = 'power3.out',
        } = options;

        const section = document.querySelector(sectionSelector);
        if (!section) return;

        const children = section.querySelectorAll(childSelector);

        // Reveal the section wrapper itself
        gsap.to(section, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: duration,
            ease: ease,
            // Clean up GPU layer once animation is done
            onComplete: () => { section.style.willChange = 'auto'; },
            scrollTrigger: {
                trigger: section,
                start: sectionStart,
                once: true,
                invalidateOnRefresh: true,
            }
        });

        // Stagger the child elements with a slight delay after the section appears
        if (children.length) {
            gsap.to(children, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: duration,
                ease: ease,
                stagger: childStagger,
                delay: childDelay,
                // Clean up GPU layers once all children have animated
                onComplete: () => { children.forEach(c => c.style.willChange = 'auto'); },
                scrollTrigger: {
                    trigger: section,
                    start: sectionStart,
                    once: true,
                    invalidateOnRefresh: true,
                }
            });
        }
    }

    // ── 4c. About Section — Premium Line-by-Line Animation ──
    // ENTER: Each line slides up from clip mask, sequentially line 1 → 6
    // EXIT : Lines fade out top → bottom as user scrolls past the section
    const aboutSection = document.querySelector('#about');
    const aboutLabel   = document.querySelector('.about-label');
    const lineInners   = document.querySelectorAll('.line-inner');

    if (aboutSection && lineInners.length) {

        // ── Reveal section wrapper itself ──
        gsap.to(aboutSection, {
            opacity: 1, y: 0, scale: 1,
            duration: 0.7, ease: 'power3.out',
            scrollTrigger: {
                trigger: aboutSection,
                start: 'top 85%',
                once: true,
                invalidateOnRefresh: true,
            }
        });

        // ── ENTER: Repeatable line-by-line animation ──
        // Plays every time the user scrolls DOWN into the About section from the hero.
        // Resets automatically when scrolling back up, so it's always fresh.

        // Helper: set everything back to its hidden starting state
        function resetAbout() {
            gsap.killTweensOf(lineInners);
            if (aboutLabel) gsap.killTweensOf(aboutLabel);
            gsap.set(lineInners, { y: '105%', opacity: 0 });
            if (aboutLabel) gsap.set(aboutLabel, { opacity: 0, x: -50, letterSpacing: '0.6em' });
        }

        // Helper: play the full entrance sequence
        function playAboutEntrance() {
            resetAbout(); // always start clean

            // Label slides in from left
            if (aboutLabel) {
                gsap.to(aboutLabel, {
                    opacity: 1,
                    x: 0,
                    letterSpacing: '0.3em',
                    duration: 1,
                    ease: 'power3.out',
                });
            }

            // Lines clip-reveal — one by one, top to bottom
            gsap.to(lineInners, {
                y: '0%',
                opacity: 1,
                duration: 1.1,
                ease: 'power4.out',
                stagger: { each: 0.14, from: 'start' },
                delay: 0.2,
            });
        }

        // Helper: smooth fade-out when scrolling BACK to hero (page 1)
        function smoothLeaveBack() {
            gsap.killTweensOf(lineInners);
            if (aboutLabel) gsap.killTweensOf(aboutLabel);

            // Label fades out first
            if (aboutLabel) {
                gsap.to(aboutLabel, {
                    opacity: 0,
                    x: -40,
                    duration: 0.35,
                    ease: 'power2.in',
                });
            }

            // Lines fade out top → bottom, each with a slight upward drift
            gsap.to(lineInners, {
                opacity: 0,
                y: '-12%',
                duration: 0.45,
                ease: 'power2.in',
                stagger: { each: 0.07, from: 'start' },
                onComplete: () => {
                    // Snap to below-clip position so next entrance is clean
                    gsap.set(lineInners, { y: '105%', opacity: 0 });
                    if (aboutLabel) gsap.set(aboutLabel, { opacity: 0, x: -50, letterSpacing: '0.6em' });
                }
            });
        }

        // Initial hidden state (before any scroll)
        resetAbout();

        // ScrollTrigger — replays entrance every time coming from page 1,
        // smoothly fades out every time going back to page 1.
        ScrollTrigger.create({
            trigger: aboutSection,
            start: 'top 70%',
            onEnter:     () => playAboutEntrance(), // ↓ scroll down — animate in
            onLeaveBack: () => smoothLeaveBack(),    // ↑ scroll up to hero — animate out
            invalidateOnRefresh: true,
        });


        // ── EXIT: Lines fade out top → bottom as section scrolls away ──
        // Tied directly to scroll position (scrub) so it tracks finger/wheel.
        const exitTL = gsap.timeline({
            scrollTrigger: {
                trigger: aboutSection,
                start: 'top top',          // once top of section hits viewport top
                end: 'bottom top',         // section fully scrolled away
                scrub: 0.8,               // smooth lag — feels organic
                invalidateOnRefresh: true,
            }
        });

        // Label fades first (it appeared first)
        if (aboutLabel) {
            exitTL.to(aboutLabel, {
                opacity: 0,
                x: -40,
                duration: 0.25,
                ease: 'power2.in',
            }, 0);
        }

        // Lines fade out in order: line 1 first, line 6 last
        // Slight upward drift + opacity drop — premium "wiped away" feel
        exitTL.to(lineInners, {
            opacity: 0,
            y: '-20%',
            ease: 'power2.in',
            stagger: {
                each: 0.1,          // tight stagger — sequential but quick
                from: 'start',
            },
            duration: 0.4,
        }, 0.08);
    }

    // ── 4d. Projects Section reveal ──
    revealSection('#work', '.reveal-child', {
        sectionStart: 'top 80%',
        childStagger: 0.15,
    });

    // Work cards staggered reveal with scale effect
    const workItems = document.querySelectorAll('.work-item');
    if (workItems.length) {
        gsap.fromTo(workItems,
            { opacity: 0, y: 60, scale: 0.94 },
            {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.85,
                stagger: 0.1,
                ease: 'power3.out',
                // Free GPU layers once all cards have settled
                onComplete: () => workItems.forEach(el => el.style.willChange = 'auto'),
                scrollTrigger: {
                    trigger: '.work-gallery',
                    start: 'top 82%',
                    once: true,
                    invalidateOnRefresh: true,
                }
            }
        );
    }

    // ── 4e. Tools Section reveal ──
    revealSection('#tools', '.reveal-child', {
        sectionStart: 'top 80%',
        childStagger: 0.15,
    });

    // Tool cards staggered with slight diagonal feel
    const toolCards = document.querySelectorAll('.tool-card');
    if (toolCards.length) {
        gsap.fromTo(toolCards,
            { opacity: 0, y: 40, scale: 0.95 },
            {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.75,
                stagger: {
                    amount: 0.5,
                    from: 'start',
                },
                ease: 'power3.out',
                // Free GPU layers once all cards have settled
                onComplete: () => toolCards.forEach(el => el.style.willChange = 'auto'),
                scrollTrigger: {
                    trigger: '.tools-grid',
                    start: 'top 85%',
                    once: true,
                    invalidateOnRefresh: true,
                }
            }
        );
    }

    // ── 4f. Contact / Footer Section reveal (final dramatic reveal) ──
    const contactSection = document.querySelector('#contact');
    if (contactSection) {

        const contactHeading = contactSection.querySelector('.contact-heading');
        const contactFormEl  = contactSection.querySelector('.contact-form-container');

        // Set initial hidden state via GSAP only (CSS class removed to avoid contain conflict)
        // Note: Do NOT set y on contactSection — the .footer has overflow:hidden which would clip
        // the "LET'S TALK" heading at the top if the section is translated downward.
        gsap.set(contactSection,  { opacity: 0 });
        if (contactHeading) gsap.set(contactHeading, { opacity: 0, y: -30 });
        if (contactFormEl)  gsap.set(contactFormEl,  { opacity: 0, y: 40 });

        // Trigger function — runs once when section enters viewport
        function animateContact() {
            // 1. Section fades in
            gsap.to(contactSection, {
                opacity: 1, duration: 0.9, ease: 'power3.out'
            });

            // 2. LET'S / TALK / TOGETHER heading slides up
            if (contactHeading) {
                gsap.to(contactHeading, {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    ease: 'power4.out',
                    delay: 0.2,
                });
            }

            // 3. Form slides up after heading settles
            if (contactFormEl) {
                gsap.to(contactFormEl, {
                    opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', delay: 0.5
                });
            }
        }

        // Use IntersectionObserver for reliable one-shot trigger
        const contactObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateContact();
                    contactObserver.unobserve(contactSection);
                }
            });
        }, { threshold: 0.1 });

        contactObserver.observe(contactSection);
    }

    // ── 4g. Section title chars shared animation ──
    // (Applied to titles that are NOT inside reveal-section wrappers; the reveal-section
    //  wrapper handles its own .reveal-child titles via revealSection(). This catches
    //  any remaining .section-title elements outside those contexts.)
    document.querySelectorAll('.section-title:not(.reveal-child)').forEach(title => {
        gsap.fromTo(title.querySelectorAll('.char'),
            { y: 100, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                stagger: 0.025,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: title,
                    start: 'top 82%',
                    once: true,
                    invalidateOnRefresh: true,
                }
            }
        );
    });

    // Refresh after all fonts & layout settle
    window.addEventListener('load', () => {
        ScrollTrigger.refresh();
    });

    // --------------------------------------------------------
    // 5. Mobile Menu Toggle
    // --------------------------------------------------------
    const menuToggle = document.querySelector('.menu-toggle');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('toggle-active');
            navLinks.classList.toggle('nav-active');
        });

        const mobileLinks = navLinks.querySelectorAll('a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('toggle-active');
                navLinks.classList.remove('nav-active');
            });
        });
    }

    // --------------------------------------------------------
    // 6. Ambient Sparks Particle Engine (optimised)
    // --------------------------------------------------------
    const canvas = document.getElementById('sparks-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width  = canvas.width  = window.innerWidth;
        let height = canvas.height = window.innerHeight;
        const particles = [];

        window.addEventListener('resize', () => {
            width  = canvas.width  = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        class Particle {
            constructor() { this.reset(true); }

            reset(initial) {
                this.x       = Math.random() * width;
                this.y       = initial ? Math.random() * height : height + 10;
                this.size    = Math.random() * 1.5 + 0.5;
                this.speedX  = Math.random() * 0.8 - 0.4;
                this.speedY  = Math.random() * -1 - 0.2;
                this.opacity = Math.random() * 0.5 + 0.2;
                // Pre-randomised phase so each particle oscillates differently
                // without needing Date.now() per-particle each frame
                this.phase = Math.random() * Math.PI * 2;
            }

            update(gtime) {
                this.x += this.speedX;
                this.y += this.speedY;
                // gtime increments once globally per frame — zero extra Date.now() calls
                this.glow = Math.abs(Math.sin(gtime + this.phase)) * 0.5 + 0.2;
                if (this.y < -10 || this.x < -10 || this.x > width + 10) this.reset(false);
            }

            draw() {
                const alpha = this.opacity * this.glow;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(200, 180, 255, ${alpha})`;
                ctx.fill();

                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(167, 100, 255, ${alpha * 0.2})`;
                ctx.fill();
            }
        }

        // 40 particles instead of 50 — imperceptible visual difference, 20% less canvas work
        for (let i = 0; i < 40; i++) particles.push(new Particle());

        // 30 fps cap for canvas — particles move ~1px/frame so motion stays smooth
        // This frees ~16ms of main-thread budget every other frame for scroll compositing
        let lastParticleFrame = 0;
        const animateSparks = (timestamp) => {
            requestAnimationFrame(animateSparks);
            if (timestamp - lastParticleFrame < 33) return; // ~30 fps gate
            lastParticleFrame = timestamp;
            const gtime = timestamp * 0.001; // seconds, computed once for all particles
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => { p.update(gtime); p.draw(); });
        };

        requestAnimationFrame(animateSparks);
    }

});
