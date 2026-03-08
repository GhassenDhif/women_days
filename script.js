document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const revealBtn = document.getElementById('revealBtn');
    const closeBtn = document.getElementById('closeBtn');
    const mainCard = document.getElementById('mainCard');
    const bgMusic = document.getElementById('bgMusic');
    const musicControl = document.getElementById('musicControl');
    const musicIcon = document.getElementById('musicIcon');
    const scrollContainer = document.getElementById('scrollContainer');

    // State Variables
    let isRevealed = false;
    let musicPlaying = false;
    let particleInterval = null;

    // Initialize floating ambient dust in the background
    initAmbientDust();

    // Event Listeners
    revealBtn.addEventListener('click', handleReveal);
    closeBtn.addEventListener('click', handleClose);
    musicControl.addEventListener('click', toggleMusic);

    function handleReveal() {
        if (isRevealed) return;
        isRevealed = true;

        // Open Card
        mainCard.classList.add('is-open');

        // Play Music
        playMusic();

        // Show Music Controls
        setTimeout(() => {
            musicControl.style.display = 'flex';
            musicControl.style.animation = 'fadeIn 1s ease forwards';
        }, 1000);

        // Start premium falling particles
        startGoldenParticles();

        // Reset scroll position for the letter so text reveals properly from the top down
        setTimeout(() => {
            scrollContainer.scrollTop = 0;
        }, 500);
    }

    function handleClose() {
        if (!isRevealed) return;
        isRevealed = false;
        mainCard.classList.remove('is-open');
        stopGoldenParticles();
    }

    function playMusic() {
        bgMusic.volume = 0; // Start at 0 for fade in
        bgMusic.play().then(() => {
            musicPlaying = true;
            fadeAudioIn();
            updateMusicIcon();
        }).catch(e => {
            console.log("Audio play failed (maybe blocked by browser):", e);
            // Browser might block auto-play until actual user click, 
            // but since handleReveal is fired by a click, it should work.
        });
    }

    function fadeAudioIn() {
        let vol = 0;
        const fadeInterval = setInterval(() => {
            if (vol < 0.3) { // Max volume 30% for elegance
                vol += 0.02;
                bgMusic.volume = vol;
            } else {
                clearInterval(fadeInterval);
            }
        }, 200);
    }

    function toggleMusic() {
        if (musicPlaying) {
            bgMusic.pause();
            musicPlaying = false;
            musicControl.classList.add('muted');
            // Muted Icon SVG
            musicIcon.innerHTML = `<line x1="1" y1="1" x2="23" y2="23"></line><path d="M9 9v6a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line>`;
        } else {
            bgMusic.play();
            musicPlaying = true;
            musicControl.classList.remove('muted');
            // Playing Icon SVG
            musicIcon.innerHTML = `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>`;
        }
    }

    /* ==== Visual Effects ==== */

    function initAmbientDust() {
        const dustContainer = document.getElementById('floatingDust');
        for (let i = 0; i < 40; i++) {
            createDust(dustContainer);
        }
    }

    function createDust(container) {
        const dust = document.createElement('div');
        dust.classList.add('dust-particle');

        const size = Math.random() * 3 + 1;
        dust.style.width = `${size}px`;
        dust.style.height = `${size}px`;

        dust.style.left = `${Math.random() * 100}vw`;
        dust.style.top = `${Math.random() * 100}vh`;

        dust.style.animationDuration = `${Math.random() * 20 + 15}s`;
        dust.style.animationDelay = `${Math.random() * 5}s`;

        container.appendChild(dust);

        // Re-create infinitely
        setTimeout(() => {
            dust.remove();
            createDust(container);
        }, 35000);
    }

    function startGoldenParticles() {
        // Initial burst
        for (let i = 0; i < 15; i++) {
            setTimeout(createPremiumParticle, i * 150);
        }

        // Continuous steady fall
        particleInterval = setInterval(createPremiumParticle, 600);
    }

    function stopGoldenParticles() {
        clearInterval(particleInterval);
    }

    function createPremiumParticle() {
        const pContainer = document.getElementById('particles');
        const p = document.createElement('div');
        p.classList.add('particle-feather');

        // Randomize
        const size = Math.random() * 8 + 3; // 3px to 11px
        const startX = Math.random() * window.innerWidth;
        const duration = Math.random() * 8 + 8; // 8s to 16s

        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
        p.style.left = `${startX}px`;
        p.style.top = `-20px`;

        // Add subtle gold tint to some particles
        if (Math.random() > 0.7) {
            p.style.background = 'radial-gradient(circle, rgba(212, 175, 55, 0.9) 0%, rgba(212, 175, 55, 0) 70%)';
            p.style.boxShadow = '0 0 10px rgba(212, 175, 55, 0.5)';
        }

        pContainer.appendChild(p);

        // Physics logic using requestAnimationFrame for ultra-smooth rendering
        let posY = -20;
        let posX = startX;
        let sway = Math.random() * Math.PI * 2; // Start angle for sin wave wobble
        const swayWidth = Math.random() * 1.5 + 0.5; // Wobble width
        const fallSpeed = window.innerHeight / (duration * 60); // px per frame roughly
        let opacity = 0;
        let rotation = Math.random() * 360;

        function animateFrame() {
            posY += fallSpeed;

            // Gentle sway falling effect
            sway += 0.02;
            posX += Math.sin(sway) * swayWidth;
            rotation += 0.5;

            // Fade in and out
            if (posY < window.innerHeight * 0.1) {
                opacity += 0.02;
            } else if (posY > window.innerHeight * 0.8) {
                opacity -= 0.01;
            } else {
                opacity = Math.min(0.8, opacity + 0.05);
            }

            p.style.transform = `translate(${posX - startX}px, ${posY + 20}px) rotate(${rotation}deg)`;
            p.style.opacity = Math.max(0, opacity);

            if (posY < window.innerHeight + 50 && opacity >= -0.1) {
                requestAnimationFrame(animateFrame);
            } else {
                p.remove();
            }
        }

        requestAnimationFrame(animateFrame);
    }
});
