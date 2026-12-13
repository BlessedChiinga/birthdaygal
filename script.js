const openingScreen = document.getElementById("openingScreen");
const birthdayPage = document.getElementById("birthdayPage");
const envelope = document.getElementById("envelope");
const music = document.getElementById("birthdayMusic");
const musicButton = document.getElementById("musicButton");
const decorations = document.getElementById("decorations");

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

let opened = false;
let particles = [];
let animationFrame = null;
let celebrationTimers = [];
let resumeMusic = false;

const colors = [
    "#ff69b4",
    "#ffb6c1",
    "#ffd700",
    "#ffffff",
    "#c084fc",
    "#ff477e",
    "#67e8f9"
];

/* Random number generator */

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function randomColor() {
    return colors[Math.floor(Math.random() * colors.length)];
}

/* Open the birthday envelope */

function openSurprise() {

    if (opened) return;

    opened = true;

    envelope.classList.add("open");
    envelope.disabled = true;

    // Start music following the user's click.

    music.volume = 0.45;

    music.play().catch(() => {
        musicButton.textContent = "▶ Play Music";
    });

    setTimeout(() => {

        openingScreen.classList.add("fade-out");

        birthdayPage.hidden = false;

        celebrate();

    }, reducedMotion ? 100 : 1400);

    setTimeout(() => {

        openingScreen.hidden = true;

        window.scrollTo(0, 0);

        initializeScrollAnimations();

        startFloatingHearts();

    }, reducedMotion ? 150 : 2200);
}

/* Music control */

function toggleMusic() {

    if (music.paused) {

        // Pause any playing videos.

        document.querySelectorAll("video").forEach(video => {
            video.pause();
        });

        music.play().catch(() => {
            musicButton.textContent = "Music unavailable";
        });

    } else {

        resumeMusic = false;
        music.pause();

    }
}

music.addEventListener("play", () => {
    musicButton.textContent = "⏸ Pause Music";
});

music.addEventListener("pause", () => {
    musicButton.textContent = "🎵 Play Music";
});

/* Pause background music when a video plays */

document.querySelectorAll("video").forEach(video => {

    video.addEventListener("play", () => {

        if (!music.paused) {
            resumeMusic = true;
            music.pause();
        }

        document.querySelectorAll("video").forEach(other => {

            if (other !== video) {
                other.pause();
            }

        });

    });

    function restoreMusic() {

        const videoPlaying = Array.from(
            document.querySelectorAll("video")
        ).some(item => !item.paused && !item.ended);

        if (resumeMusic && !videoPlaying) {

            resumeMusic = false;

            music.play().catch(() => {});

        }
    }

    video.addEventListener("pause", restoreMusic);
    video.addEventListener("ended", restoreMusic);

});

/* Scroll to photographs */

function showMemories() {

    document.getElementById("memories").scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth"
    });

}

/* Resize fireworks canvas */

function resizeCanvas() {

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();

/* Firework particles */

class Particle {

    constructor(x, y, color) {

        this.x = x;
        this.y = y;
        this.color = color;

        const angle = random(0, Math.PI * 2);
        const speed = random(1, 7);

        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.alpha = 1;
        this.gravity = 0.055;
        this.friction = 0.985;
        this.size = random(1.2, 3.5);
        this.decay = random(0.008, 0.018);

    }

    update() {

        this.vx *= this.friction;
        this.vy *= this.friction;

        this.vy += this.gravity;

        this.x += this.vx;
        this.y += this.vy;

        this.alpha -= this.decay;

    }

    draw() {

        ctx.save();

        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;

        ctx.shadowBlur = 12;
        ctx.shadowColor = this.color;

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();

    }
}

/* Create firework explosion */

function createFirework(x, y) {

    if (reducedMotion) return;

    const color = randomColor();

    for (let i = 0; i < 90; i++) {

        particles.push(new Particle(x, y, color));

    }

    if (animationFrame === null) {

        animationFrame = requestAnimationFrame(
            animateFireworks
        );

    }
}

/* Animate fireworks */

function animateFireworks() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles = particles.filter(particle => {

        particle.update();

        if (particle.alpha <= 0) {
            return false;
        }

        particle.draw();

        return true;

    });

    if (particles.length > 0) {

        animationFrame = requestAnimationFrame(
            animateFireworks
        );

    } else {

        animationFrame = null;

    }
}

/* Create balloons */

function createBalloon() {

    const balloon = document.createElement("div");

    balloon.className = "balloon";

    balloon.style.left = random(0, 90) + "%";
    balloon.style.background = randomColor();

    balloon.style.animationDuration =
        random(6, 12) + "s";

    balloon.style.scale = random(0.65, 1.25);

    decorations.appendChild(balloon);

    balloon.addEventListener("animationend", () => {
        balloon.remove();
    }, { once: true });

}

/* Create confetti */

function createConfetti() {

    const confetti = document.createElement("div");

    confetti.className = "confetti";

    confetti.style.left = random(0, 100) + "%";
    confetti.style.background = randomColor();

    confetti.style.animationDuration =
        random(3, 7) + "s";

    confetti.style.borderRadius =
        Math.random() > 0.5 ? "50%" : "2px";

    decorations.appendChild(confetti);

    confetti.addEventListener("animationend", () => {
        confetti.remove();
    }, { once: true });

}

/* Create floating hearts */

function createHeart() {

    if (reducedMotion) return;

    const heart = document.createElement("div");

    const hearts = [
        "❤️",
        "💖",
        "💕",
        "💗",
        "💝",
        "✨",
        "🌹"
    ];

    heart.className = "floating-heart";

    heart.textContent = hearts[
        Math.floor(Math.random() * hearts.length)
    ];

    heart.style.left = random(0, 95) + "%";

    heart.style.fontSize = random(16, 35) + "px";

    heart.style.animationDuration =
        random(6, 12) + "s";

    decorations.appendChild(heart);

    heart.addEventListener("animationend", () => {
        heart.remove();
    }, { once: true });

}

/* Continuous floating hearts */

function startFloatingHearts() {

    if (reducedMotion) return;

    setInterval(() => {

        if (!document.hidden) {
            createHeart();
        }

    }, 650);

}

/* Complete birthday celebration */

function celebrate() {

    if (reducedMotion) return;

    // Prevent repeated clicks from stacking animations.

    celebrationTimers.forEach(clearTimeout);
    celebrationTimers = [];

    // Fireworks

    for (let i = 0; i < 20; i++) {

        const timer = setTimeout(() => {

            createFirework(
                random(canvas.width * 0.1, canvas.width * 0.9),
                random(canvas.height * 0.1, canvas.height * 0.65)
            );

        }, i * 350);

        celebrationTimers.push(timer);

    }

    // Balloons

    for (let i = 0; i < 25; i++) {

        const timer = setTimeout(() => {

            createBalloon();

        }, i * 160);

        celebrationTimers.push(timer);

    }

    // Confetti

    for (let i = 0; i < 120; i++) {

        const timer = setTimeout(() => {

            createConfetti();

        }, i * 25);

        celebrationTimers.push(timer);

    }

}

/* Scroll reveal animations */

function initializeScrollAnimations() {

    const elements = document.querySelectorAll(".reveal");

    if (reducedMotion || !("IntersectionObserver" in window)) {

        elements.forEach(element => {
            element.classList.add("visible");
        });

        return;
    }

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.1
    });

    elements.forEach(element => {

        observer.observe(element);

    });

}

/* Enlarge photographs */

function openPhoto(source) {

    document.getElementById("expandedPhoto").src = source;

    document.getElementById("photoModal").hidden = false;

    document.body.style.overflow = "hidden";

}

function closePhoto() {

    document.getElementById("photoModal").hidden = true;

    document.body.style.overflow = "";

}

/* Birthday cake interaction */

function makeWish() {

    const cake = document.getElementById("cake");

    cake.textContent = "💝";

    document.getElementById("wishMessage").textContent =
        "May your beautiful wish come true, Gloria! ❤️";

    celebrate();

}

/* Final birthday surprise */

function finalSurprise() {

    document.getElementById("finalModal").hidden = false;

    document.body.style.overflow = "hidden";

    celebrate();

}

function closeFinal() {

    document.getElementById("finalModal").hidden = true;

    document.body.style.overflow = "";

}

/* Close popups using Escape */

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closePhoto();
        closeFinal();

    }

});

/* Close final popup by clicking outside */

document.getElementById("finalModal")
    .addEventListener("click", event => {

        if (event.target.id === "finalModal") {

            closeFinal();

        }

    });