// Error handling
window.addEventListener('error', function(e) {
    console.error('Game error:', e.error);
    document.getElementById('error-message').style.display = 'block';
    document.getElementById('error-message').textContent = 'Error loading game: ' + e.error.message;
});

// Wait for Kaboom to load
window.addEventListener('load', function() {
    if (typeof kaboom === 'undefined') {
        document.getElementById('error-message').style.display = 'block';
        document.getElementById('error-message').textContent = 'Kaboom.js failed to load. Please check your internet connection.';
        return;
    }

    // Initialize Kaboom with enhanced graphics
    kaboom({
        global: true,
        fullscreen: false,
        scale: 1,
        debug: false,
        clearColor: [0.1, 0.1, 0.2, 1], // Dark blue background
        width: 800,
        height: 600,
        canvas: document.querySelector("#game-container")
    });

    // Load assets and create enhanced graphics
    loadSprite("player", "data:image/svg+xml;base64," + btoa(`
        <svg width="32" height="32" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="playerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#3498db;stop-opacity:1" />
                    <stop offset="100%" style="stop-color:#2980b9;stop-opacity:1" />
                </linearGradient>
                <filter id="glow">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                    <feMerge> 
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>
            <rect width="32" height="32" rx="4" fill="url(#playerGrad)" filter="url(#glow)"/>
            <circle cx="16" cy="12" r="3" fill="#ecf0f1"/>
            <rect x="12" y="18" width="8" height="10" fill="#ecf0f1"/>
        </svg>
    `));

    loadSprite("platform", "data:image/svg+xml;base64," + btoa(`
        <svg width="128" height="32" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="platformGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style="stop-color:#27ae60;stop-opacity:1" />
                    <stop offset="100%" style="stop-color:#229954;stop-opacity:1" />
                </linearGradient>
            </defs>
            <rect width="128" height="32" rx="4" fill="url(#platformGrad)"/>
            <rect x="4" y="4" width="120" height="4" fill="#2ecc71" opacity="0.6"/>
            <rect x="4" y="24" width="120" height="4" fill="#27ae60" opacity="0.8"/>
        </svg>
    `));

    loadSprite("blueBox", "data:image/svg+xml;base64," + btoa(`
        <svg width="24" height="24" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#3498db;stop-opacity:1" />
                    <stop offset="100%" style="stop-color:#2980b9;stop-opacity:1" />
                </linearGradient>
                <filter id="blueGlow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge> 
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>
            <rect width="24" height="24" rx="3" fill="url(#blueGrad)" filter="url(#blueGlow)"/>
            <text x="12" y="16" text-anchor="middle" fill="white" font-size="12" font-weight="bold">S</text>
        </svg>
    `));

    loadSprite("redBox", "data:image/svg+xml;base64," + btoa(`
        <svg width="24" height="24" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="redGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#e74c3c;stop-opacity:1" />
                    <stop offset="100%" style="stop-color:#c0392b;stop-opacity:1" />
                </linearGradient>
                <filter id="redGlow">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                    <feMerge> 
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>
            <rect width="24" height="24" rx="3" fill="url(#redGrad)" filter="url(#redGlow)"/>
            <text x="12" y="16" text-anchor="middle" fill="white" font-size="12" font-weight="bold">!</text>
        </svg>
    `));

    loadSprite("shield", "data:image/svg+xml;base64," + btoa(`
        <svg width="40" height="40" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="shieldGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" style="stop-color:#f39c12;stop-opacity:0.8" />
                    <stop offset="100%" style="stop-color:#e67e22;stop-opacity:0.3" />
                </radialGradient>
                <filter id="shieldGlow">
                    <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                    <feMerge> 
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>
            <circle cx="20" cy="20" r="18" fill="url(#shieldGrad)" filter="url(#shieldGlow)"/>
            <circle cx="20" cy="20" r="15" fill="none" stroke="#f39c12" stroke-width="2" opacity="0.8"/>
        </svg>
    `));

    // Game state
    let gameState = {
        score: 0,
        shieldActive: false,
        shieldTimeLeft: 0,
        lives: 3
    };

    // Create enhanced player with shield capability
    const player = add([
        sprite("player"),
        pos(100, 100),
        area(),
        body(),
        {
            speed: 200,
            jumpForce: 400,
            hasShield: false,
            shieldTimer: 0
        }
    ]);

    // Shield visual effect
    let shieldEffect = null;

    // Create enhanced platforms with better graphics
    const platforms = [
        add([sprite("platform"), pos(0, 568), area(), body({ isStatic: true }), scale(6.25, 1)]), // Ground
        add([sprite("platform"), pos(200, 450), area(), body({ isStatic: true })]),
        add([sprite("platform"), pos(400, 350), area(), body({ isStatic: true })]),
        add([sprite("platform"), pos(600, 250), area(), body({ isStatic: true })]),
        add([sprite("platform"), pos(100, 200), area(), body({ isStatic: true })]),
        add([sprite("platform"), pos(300, 150), area(), body({ isStatic: true })]),
    ];

    // Create blue boxes (shield power-ups)
    const blueBoxes = [
        add([sprite("blueBox"), pos(250, 420), area(), "blueBox"]),
        add([sprite("blueBox"), pos(450, 320), area(), "blueBox"]),
        add([sprite("blueBox"), pos(650, 220), area(), "blueBox"]),
        add([sprite("blueBox"), pos(150, 170), area(), "blueBox"]),
        add([sprite("blueBox"), pos(350, 120), area(), "blueBox"]),
    ];

    // Create red boxes (dangerous obstacles)
    const redBoxes = [
        add([sprite("redBox"), pos(300, 420), area(), "redBox"]),
        add([sprite("redBox"), pos(500, 320), area(), "redBox"]),
        add([sprite("redBox"), pos(700, 220), area(), "redBox"]),
        add([sprite("redBox"), pos(200, 170), area(), "redBox"]),
        add([sprite("redBox"), pos(400, 120), area(), "redBox"]),
    ];

    // Add particle effects
    function createParticles(pos, color) {
        for (let i = 0; i < 8; i++) {
            add([
                circle(2),
                pos(pos),
                color(color),
                move(rand(-100, 100), rand(-100, 100)),
                lifespan(0.5),
                opacity(1),
            ]);
        }
    }

    // Shield activation function
    function activateShield() {
        gameState.shieldActive = true;
        gameState.shieldTimeLeft = 10;
        player.hasShield = true;
        
        // Create shield visual effect
        if (shieldEffect) shieldEffect.destroy();
        shieldEffect = add([
            sprite("shield"),
            pos(player.pos.x - 4, player.pos.y - 4),
            "shieldEffect"
        ]);

        // Add shield activation particles
        createParticles(player.pos, rgb(243, 156, 18));
        
        // Play shield sound effect (visual feedback)
        add([
            text("SHIELD ACTIVATED!", { size: 20 }),
            pos(player.pos.x - 60, player.pos.y - 40),
            color(243, 156, 18),
            lifespan(1),
            move(0, -50),
        ]);
    }

    // Shield deactivation function
    function deactivateShield() {
        gameState.shieldActive = false;
        gameState.shieldTimeLeft = 0;
        player.hasShield = false;
        
        if (shieldEffect) {
            shieldEffect.destroy();
            shieldEffect = null;
        }
        
        // Add shield deactivation particles
        createParticles(player.pos, rgb(231, 76, 60));
    }

    // Update shield effect position
    player.onUpdate(() => {
        if (shieldEffect && player.hasShield) {
            shieldEffect.pos = vec2(player.pos.x - 4, player.pos.y - 4);
        }
    });

    // Shield timer update
    onUpdate(() => {
        if (gameState.shieldActive) {
            gameState.shieldTimeLeft -= dt();
            if (gameState.shieldTimeLeft <= 0) {
                deactivateShield();
            }
        }
    });

    // Set gravity
    setGravity(800);

    // Enhanced player movement with visual feedback
    onKeyDown("left", () => {
        player.move(-player.speed, 0);
        player.flipX = true;
    });

    onKeyDown("right", () => {
        player.move(player.speed, 0);
        player.flipX = false;
    });

    onKeyPress("space", () => {
        if (player.isGrounded()) {
            player.jump(player.jumpForce);
            createParticles(vec2(player.pos.x + 16, player.pos.y + 32), rgb(52, 152, 219));
        }
    });

    // Alternative controls
    onKeyPress("up", () => {
        if (player.isGrounded()) {
            player.jump(player.jumpForce);
            createParticles(vec2(player.pos.x + 16, player.pos.y + 32), rgb(52, 152, 219));
        }
    });

    onKeyDown("a", () => {
        player.move(-player.speed, 0);
        player.flipX = true;
    });

    onKeyDown("d", () => {
        player.move(player.speed, 0);
        player.flipX = false;
    });

    onKeyPress("w", () => {
        if (player.isGrounded()) {
            player.jump(player.jumpForce);
            createParticles(vec2(player.pos.x + 16, player.pos.y + 32), rgb(52, 152, 219));
        }
    });

    // Keep player in bounds
    player.onUpdate(() => {
        if (player.pos.x < 0) player.pos.x = 0;
        if (player.pos.x > 800 - 32) player.pos.x = 800 - 32;
    });

    // Collision with blue boxes (shield power-ups)
    player.onCollide("blueBox", (blueBox) => {
        blueBox.destroy();
        gameState.score += 10;
        activateShield();
        createParticles(blueBox.pos, rgb(52, 152, 219));
        
        // Add score text
        add([
            text("+10", { size: 16 }),
            pos(blueBox.pos.x, blueBox.pos.y - 20),
            color(52, 152, 219),
            lifespan(1),
            move(0, -30),
        ]);
    });

    // Collision with red boxes (dangerous obstacles)
    player.onCollide("redBox", (redBox) => {
        if (player.hasShield) {
            // Shield protects player
            redBox.destroy();
            gameState.score += 5;
            createParticles(redBox.pos, rgb(243, 156, 18));
            
            add([
                text("SHIELD BLOCKED!", { size: 14 }),
                pos(redBox.pos.x - 30, redBox.pos.y - 20),
                color(243, 156, 18),
                lifespan(0.8),
                move(0, -20),
            ]);
        } else {
            // Player takes damage
            gameState.lives--;
            redBox.destroy();
            createParticles(player.pos, rgb(231, 76, 60));
            
            // Visual feedback for damage
            player.color = rgb(231, 76, 60);
            wait(0.2, () => {
                player.color = rgb(52, 152, 219);
            });
            
            add([
                text("OUCH!", { size: 18 }),
                pos(player.pos.x - 20, player.pos.y - 30),
                color(231, 76, 60),
                lifespan(1),
                move(0, -40),
            ]);
        }
    });

    // Enhanced UI with better graphics
    add([
        text("SCORE: " + gameState.score, { size: 18, font: "arial" }),
        pos(10, 10),
        color(255, 255, 255),
        "scoreText"
    ]);

    add([
        text("LIVES: " + gameState.lives, { size: 18, font: "arial" }),
        pos(10, 35),
        color(255, 255, 255),
        "livesText"
    ]);

    add([
        text("SHIELD: " + (gameState.shieldActive ? Math.ceil(gameState.shieldTimeLeft) + "s" : "OFF"), { size: 18, font: "arial" }),
        pos(10, 60),
        color(gameState.shieldActive ? rgb(243, 156, 18) : rgb(255, 255, 255)),
        "shieldText"
    ]);

    add([
        text("Use Arrow Keys or WASD to move", { size: 14 }),
        pos(10, 580),
        color(200, 200, 200)
    ]);

    add([
        text("Space or Up/W to jump", { size: 14 }),
        pos(10, 595),
        color(200, 200, 200)
    ]);

    add([
        text("Hit BLUE boxes for SHIELD power-up!", { size: 14 }),
        pos(400, 580),
        color(52, 152, 219)
    ]);

    add([
        text("Avoid RED boxes!", { size: 14 }),
        pos(400, 595),
        color(231, 76, 60)
    ]);

    // Update UI
    onUpdate(() => {
        get("scoreText")[0].text = "SCORE: " + gameState.score;
        get("livesText")[0].text = "LIVES: " + gameState.lives;
        get("shieldText")[0].text = "SHIELD: " + (gameState.shieldActive ? Math.ceil(gameState.shieldTimeLeft) + "s" : "OFF");
        get("shieldText")[0].color = gameState.shieldActive ? rgb(243, 156, 18) : rgb(255, 255, 255);
    });

    // Reset game if player falls off or loses all lives
    player.onUpdate(() => {
        if (player.pos.y > 600) {
            gameState.lives--;
            player.pos = vec2(100, 100);
            if (gameState.lives <= 0) {
                // Game over
                add([
                    text("GAME OVER!", { size: 48 }),
                    pos(250, 250),
                    color(231, 76, 60)
                ]);
                add([
                    text("Final Score: " + gameState.score, { size: 24 }),
                    pos(300, 320),
                    color(255, 255, 255)
                ]);
                add([
                    text("Press R to restart", { size: 18 }),
                    pos(320, 360),
                    color(200, 200, 200)
                ]);
            }
        }
    });

    // Restart game
    onKeyPress("r", () => {
        if (gameState.lives <= 0) {
            go("game");
        }
    });

    console.log('Enhanced game loaded successfully!');
}); 