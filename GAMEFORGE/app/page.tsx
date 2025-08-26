'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';

// Game constants
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PLAYER_SPEED = 6;
const BULLET_SPEED = 10;
const ENEMY_SPEED = 2;
const PARTICLE_COUNT = 50;

// Game interfaces
interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityX?: number;
  velocityY?: number;
}

interface Player extends GameObject {
  health: number;
  maxHealth: number;
  shield: number;
  maxShield: number;
  energy: number;
  maxEnergy: number;
  weaponLevel: number;
  invulnerable: number;
}

interface Enemy extends GameObject {
  health: number;
  maxHealth: number;
  type: 'basic' | 'fast' | 'heavy' | 'boss' | 'kamikaze';
  lastShot: number;
  shootPattern: number;
  angle: number;
}

interface Bullet extends GameObject {
  isPlayerBullet: boolean;
  damage: number;
  color: string;
  trail: Array<{x: number, y: number, alpha: number}>;
}

interface Particle {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  type: 'explosion' | 'spark' | 'smoke' | 'energy';
}

interface PowerUp extends GameObject {
  type: 'health' | 'shield' | 'energy' | 'weapon' | 'multishot' | 'rapidfire';
  collected: boolean;
  pulsePhase: number;
}

interface Explosion {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export default function SpaceWarGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'paused' | 'gameOver'>('menu');
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [combo, setCombo] = useState(0);
  const [comboTimer, setComboTimer] = useState(0);
  
  // Game objects
  const gameObjects = useRef({
    player: {
      x: CANVAS_WIDTH / 2 - 25,
      y: CANVAS_HEIGHT - 80,
      width: 50,
      height: 40,
      health: 100,
      maxHealth: 100,
      shield: 100,
      maxShield: 100,
      energy: 100,
      maxEnergy: 100,
      weaponLevel: 1,
      invulnerable: 0,
    } as Player,
    enemies: [] as Enemy[],
    bullets: [] as Bullet[],
    particles: [] as Particle[],
    powerUps: [] as PowerUp[],
    explosions: [] as Explosion[],
    keys: {} as Record<string, boolean>,
    lastShot: 0,
    gameTime: 0,
    screenShake: 0,
    backgroundStars: [] as Array<{x: number, y: number, speed: number, brightness: number}>,
  });

  // Initialize background stars
  useEffect(() => {
    const stars = [];
    for (let i = 0; i < 100; i++) {
      stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        speed: Math.random() * 2 + 0.5,
        brightness: Math.random() * 0.8 + 0.2,
      });
    }
    gameObjects.current.backgroundStars = stars;
  }, []);

  // Input handling
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    gameObjects.current.keys[e.code] = true;
    if (e.code === 'Escape' && gameState === 'playing') {
      setGameState('paused');
    }
  }, [gameState]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    gameObjects.current.keys[e.code] = false;
  }, []);

  // Touch handling for mobile
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setTouchStart({
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      });
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!touchStart || gameState !== 'playing') return;
    
    const touch = e.touches[0];
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const touchX = touch.clientX - rect.left;
      const player = gameObjects.current.player;
      
      const targetX = (touchX / rect.width) * CANVAS_WIDTH - player.width / 2;
      player.x = Math.max(0, Math.min(CANVAS_WIDTH - player.width, targetX));
    }
  }, [touchStart, gameState]);

  // Collision detection
  const checkCollision = (obj1: GameObject, obj2: GameObject): boolean => {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
  };

  // Create enhanced particle effects
  const createParticles = (x: number, y: number, count: number, color: string, type: Particle['type'] = 'explosion') => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = Math.random() * 6 + 2;
      
      gameObjects.current.particles.push({
        x: x + Math.random() * 20 - 10,
        y: y + Math.random() * 20 - 10,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        life: type === 'explosion' ? 80 : type === 'energy' ? 40 : 60,
        maxLife: type === 'explosion' ? 80 : type === 'energy' ? 40 : 60,
        color,
        size: type === 'explosion' ? Math.random() * 6 + 3 : Math.random() * 4 + 2,
        type,
      });
    }
  };

  // Create explosion effect
  const createExplosion = (x: number, y: number, size: number, color: string) => {
    gameObjects.current.explosions.push({
      x,
      y,
      radius: 0,
      maxRadius: size,
      life: 30,
      maxLife: 30,
      color,
    });
    
    // Screen shake
    gameObjects.current.screenShake = Math.min(gameObjects.current.screenShake + size / 10, 15);
    
    // Enhanced particles
    createParticles(x, y, size / 3, color, 'explosion');
    createParticles(x, y, size / 5, '#ffffff', 'spark');
  };

  // Spawn enhanced enemies
  const spawnEnemy = () => {
    const types: Enemy['type'][] = wave < 5 ? ['basic', 'fast'] : 
                                   wave < 10 ? ['basic', 'fast', 'heavy'] :
                                   wave < 15 ? ['basic', 'fast', 'heavy', 'kamikaze'] :
                                   ['basic', 'fast', 'heavy', 'kamikaze', 'boss'];
    
    // Boss spawn logic
    if (wave % 5 === 0 && Math.random() < 0.3 && gameObjects.current.enemies.filter(e => e.type === 'boss').length === 0) {
      const boss: Enemy = {
        x: CANVAS_WIDTH / 2 - 75,
        y: -100,
        width: 150,
        height: 100,
        velocityX: 0,
        velocityY: 1,
        health: 500 + wave * 50,
        maxHealth: 500 + wave * 50,
        type: 'boss',
        lastShot: 0,
        shootPattern: 0,
        angle: 0,
      };
      gameObjects.current.enemies.push(boss);
      return;
    }
    
    const type = types[Math.floor(Math.random() * types.length)];
    
    let enemy: Enemy;
    switch (type) {
      case 'fast':
        enemy = {
          x: Math.random() * (CANVAS_WIDTH - 30),
          y: -40,
          width: 30,
          height: 30,
          velocityX: (Math.random() - 0.5) * 6,
          velocityY: ENEMY_SPEED * 2,
          health: 25 + wave * 5,
          maxHealth: 25 + wave * 5,
          type,
          lastShot: 0,
          shootPattern: 0,
          angle: 0,
        };
        break;
      case 'heavy':
        enemy = {
          x: Math.random() * (CANVAS_WIDTH - 60),
          y: -60,
          width: 60,
          height: 50,
          velocityX: (Math.random() - 0.5) * 2,
          velocityY: ENEMY_SPEED * 0.8,
          health: 100 + wave * 15,
          maxHealth: 100 + wave * 15,
          type,
          lastShot: 0,
          shootPattern: 0,
          angle: 0,
        };
        break;
      case 'kamikaze':
        enemy = {
          x: Math.random() * (CANVAS_WIDTH - 35),
          y: -35,
          width: 35,
          height: 35,
          velocityX: 0,
          velocityY: ENEMY_SPEED * 1.5,
          health: 50 + wave * 8,
          maxHealth: 50 + wave * 8,
          type,
          lastShot: 0,
          shootPattern: 0,
          angle: 0,
        };
        break;
      default:
        enemy = {
          x: Math.random() * (CANVAS_WIDTH - 40),
          y: -40,
          width: 40,
          height: 35,
          velocityX: (Math.random() - 0.5) * 3,
          velocityY: ENEMY_SPEED,
          health: 50 + wave * 8,
          maxHealth: 50 + wave * 8,
          type,
          lastShot: 0,
          shootPattern: 0,
          angle: 0,
        };
    }
    
    gameObjects.current.enemies.push(enemy);
  };

  // Enhanced power-up spawning
  const spawnPowerUp = () => {
    if (Math.random() < 0.4) {
      const types: PowerUp['type'][] = ['health', 'shield', 'energy', 'weapon', 'multishot', 'rapidfire'];
      const type = types[Math.floor(Math.random() * types.length)];
      
      gameObjects.current.powerUps.push({
        x: Math.random() * (CANVAS_WIDTH - 30),
        y: -30,
        width: 30,
        height: 30,
        velocityY: 2,
        type,
        collected: false,
        pulsePhase: 0,
      });
    }
  };

  // Enhanced shooting system
  const playerShoot = () => {
    const player = gameObjects.current.player;
    const currentTime = Date.now();
    
    if (currentTime - gameObjects.current.lastShot < (player.weaponLevel >= 3 ? 100 : 150) || player.energy < 10) {
      return;
    }

    const bulletDamage = 25 + player.weaponLevel * 10;
    const bullets = [];

    // Different shooting patterns based on weapon level
    if (player.weaponLevel >= 4) {
      // Spread shot
      for (let i = -2; i <= 2; i++) {
        bullets.push({
          x: player.x + player.width / 2 - 2,
          y: player.y,
          width: 4,
          height: 12,
          velocityX: i * 2,
          velocityY: -BULLET_SPEED,
          isPlayerBullet: true,
          damage: bulletDamage,
          color: '#00ffff',
          trail: [],
        });
      }
    } else if (player.weaponLevel >= 2) {
      // Triple shot
      for (let i = -1; i <= 1; i++) {
        bullets.push({
          x: player.x + player.width / 2 - 2 + i * 15,
          y: player.y,
          width: 4,
          height: 12,
          velocityX: i * 1,
          velocityY: -BULLET_SPEED,
          isPlayerBullet: true,
          damage: bulletDamage,
          color: '#00ffff',
          trail: [],
        });
      }
    } else {
      // Single shot
      bullets.push({
        x: player.x + player.width / 2 - 2,
        y: player.y,
        width: 4,
        height: 12,
        velocityX: 0,
        velocityY: -BULLET_SPEED,
        isPlayerBullet: true,
        damage: bulletDamage,
        color: '#00ffff',
        trail: [],
      });
    }

    gameObjects.current.bullets.push(...bullets);
    gameObjects.current.lastShot = currentTime;
    player.energy = Math.max(0, player.energy - 10);
    
    createParticles(player.x + player.width / 2, player.y, 3, '#00ffff', 'energy');
  };

  // Game update logic
  const updateGame = useCallback(() => {
    if (gameState !== 'playing') return;

    const objects = gameObjects.current;
    const currentTime = Date.now();
    objects.gameTime += 16;

    // Update background stars
    objects.backgroundStars.forEach(star => {
      star.y += star.speed;
      if (star.y > CANVAS_HEIGHT) {
        star.y = -5;
        star.x = Math.random() * CANVAS_WIDTH;
      }
    });

    // Update screen shake
    if (objects.screenShake > 0) {
      objects.screenShake *= 0.9;
      if (objects.screenShake < 0.1) objects.screenShake = 0;
    }

    // Update combo timer
    if (comboTimer > 0) {
      setComboTimer(prev => prev - 1);
      if (comboTimer <= 1) {
        setCombo(0);
      }
    }

    // Update player
    const player = objects.player;
    
    // Player invulnerability
    if (player.invulnerable > 0) {
      player.invulnerable--;
    }
    
    // Player movement
    if (objects.keys['ArrowLeft'] || objects.keys['KeyA']) {
      player.x = Math.max(0, player.x - PLAYER_SPEED);
    }
    if (objects.keys['ArrowRight'] || objects.keys['KeyD']) {
      player.x = Math.min(CANVAS_WIDTH - player.width, player.x + PLAYER_SPEED);
    }
    if (objects.keys['ArrowUp'] || objects.keys['KeyW']) {
      player.y = Math.max(0, player.y - PLAYER_SPEED);
    }
    if (objects.keys['ArrowDown'] || objects.keys['KeyS']) {
      player.y = Math.min(CANVAS_HEIGHT - player.height, player.y + PLAYER_SPEED);
    }

    // Player shooting
    if (objects.keys['Space'] || objects.keys['Enter']) {
      playerShoot();
    }

    // Regenerate energy and shield
    if (player.energy < player.maxEnergy) {
      player.energy = Math.min(player.maxEnergy, player.energy + 0.8);
    }
    if (player.shield < player.maxShield && player.health > 0) {
      player.shield = Math.min(player.maxShield, player.shield + 0.3);
    }

    // Update bullets with trails
    objects.bullets.forEach(bullet => {
      // Add trail point
      bullet.trail.unshift({ x: bullet.x + bullet.width / 2, y: bullet.y + bullet.height / 2, alpha: 1 });
      if (bullet.trail.length > 8) bullet.trail.pop();
      
      // Update trail alpha
      bullet.trail.forEach((point, index) => {
        point.alpha = 1 - (index / bullet.trail.length);
      });
      
      bullet.x += bullet.velocityX || 0;
      bullet.y += bullet.velocityY || 0;
    });

    objects.bullets = objects.bullets.filter(bullet => 
      bullet.y > -bullet.height && bullet.y < CANVAS_HEIGHT + bullet.height &&
      bullet.x > -bullet.width && bullet.x < CANVAS_WIDTH + bullet.width
    );

    // Update enemies with enhanced AI
    objects.enemies.forEach(enemy => {
      enemy.x += enemy.velocityX || 0;
      enemy.y += enemy.velocityY || 0;
      enemy.angle += 0.05;

      // Enhanced enemy behavior
      if (enemy.type === 'kamikaze') {
        // Kamikaze enemies target the player
        const dx = player.x + player.width / 2 - (enemy.x + enemy.width / 2);
        const dy = player.y + player.height / 2 - (enemy.y + enemy.height / 2);
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
          enemy.velocityX = (dx / distance) * 3;
          enemy.velocityY = (dy / distance) * 3;
        }
      } else if (enemy.type === 'boss') {
        // Boss movement pattern
        enemy.x += Math.sin(enemy.angle) * 2;
        if (enemy.y < 50) enemy.y += 0.5;
      }

      // Keep enemies on screen horizontally (except kamikaze)
      if (enemy.type !== 'kamikaze' && (enemy.x <= 0 || enemy.x >= CANVAS_WIDTH - enemy.width)) {
        enemy.velocityX = -(enemy.velocityX || 0);
      }

      // Enhanced enemy shooting patterns
      const shootDelay = enemy.type === 'boss' ? 500 : 
                        enemy.type === 'fast' ? 1500 : 
                        enemy.type === 'heavy' ? 800 : 2000;

      if (currentTime - enemy.lastShot > shootDelay) {
        if (enemy.type === 'boss') {
          // Boss shoots in multiple directions
          for (let i = 0; i < 5; i++) {
            const angle = (Math.PI / 4) * i - Math.PI / 2;
            objects.bullets.push({
              x: enemy.x + enemy.width / 2 - 3,
              y: enemy.y + enemy.height,
              width: 6,
              height: 10,
              velocityX: Math.sin(angle) * 4,
              velocityY: Math.cos(angle) * 4 + 2,
              isPlayerBullet: false,
              damage: 40,
              color: '#ff0066',
              trail: [],
            });
          }
        } else if (enemy.type !== 'kamikaze') {
          // Regular enemy shooting
          objects.bullets.push({
            x: enemy.x + enemy.width / 2 - 2,
            y: enemy.y + enemy.height,
            width: 4,
            height: 8,
            velocityY: BULLET_SPEED * 0.7,
            isPlayerBullet: false,
            damage: enemy.type === 'heavy' ? 35 : enemy.type === 'fast' ? 20 : 25,
            color: enemy.type === 'heavy' ? '#ff6600' : '#ff3366',
            trail: [],
          });
        }
        enemy.lastShot = currentTime;
        createParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height, 2, '#ff3366', 'energy');
      }
    });

    // Remove off-screen enemies
    objects.enemies = objects.enemies.filter(enemy => enemy.y < CANVAS_HEIGHT + 100);

    // Update power-ups with pulse effect
    objects.powerUps.forEach(powerUp => {
      powerUp.y += powerUp.velocityY || 0;
      powerUp.pulsePhase += 0.1;
    });
    objects.powerUps = objects.powerUps.filter(powerUp => 
      powerUp.y < CANVAS_HEIGHT + 50 && !powerUp.collected
    );

    // Update particles
    objects.particles.forEach(particle => {
      particle.x += particle.velocityX;
      particle.y += particle.velocityY;
      particle.life--;
      
      if (particle.type === 'explosion') {
        particle.velocityX *= 0.95;
        particle.velocityY *= 0.95;
      } else if (particle.type === 'energy') {
        particle.velocityY -= 0.2;
      }
    });
    objects.particles = objects.particles.filter(particle => particle.life > 0);

    // Update explosions
    objects.explosions.forEach(explosion => {
      explosion.radius = (explosion.maxRadius * (explosion.maxLife - explosion.life)) / explosion.maxLife;
      explosion.life--;
    });
    objects.explosions = objects.explosions.filter(explosion => explosion.life > 0);

    // Enhanced collision detection - bullets vs enemies
    objects.bullets.forEach((bullet, bulletIndex) => {
      if (!bullet.isPlayerBullet) return;

      objects.enemies.forEach((enemy, enemyIndex) => {
        if (checkCollision(bullet, enemy)) {
          enemy.health -= bullet.damage;
          objects.bullets.splice(bulletIndex, 1);
          
          createParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 6, '#ff6600', 'spark');

          if (enemy.health <= 0) {
            const points = enemy.type === 'boss' ? 1000 : 
                          enemy.type === 'heavy' ? 200 : 
                          enemy.type === 'fast' ? 100 : 
                          enemy.type === 'kamikaze' ? 150 : 125;
            
            // Combo system
            setCombo(prev => prev + 1);
            setComboTimer(180); // 3 seconds at 60fps
            const comboMultiplier = Math.min(combo + 1, 5);
            const finalScore = points * comboMultiplier;
            
            setScore(prev => prev + finalScore);
            objects.enemies.splice(enemyIndex, 1);
            
            // Enhanced explosion based on enemy type
            const explosionSize = enemy.type === 'boss' ? 80 : 
                                 enemy.type === 'heavy' ? 50 : 
                                 enemy.type === 'kamikaze' ? 60 : 40;
            
            createExplosion(
              enemy.x + enemy.width / 2, 
              enemy.y + enemy.height / 2, 
              explosionSize,
              enemy.type === 'boss' ? '#ff00ff' : '#ffff00'
            );
            
            // Power-up drop chance
            if (Math.random() < (enemy.type === 'boss' ? 0.8 : 0.4)) {
              spawnPowerUp();
            }
          }
        }
      });
    });

    // Collision detection - enemy bullets vs player
    objects.bullets.forEach((bullet, bulletIndex) => {
      if (bullet.isPlayerBullet || player.invulnerable > 0) return;

      if (checkCollision(bullet, player)) {
        let damage = bullet.damage;
        
        if (player.shield > 0) {
          const shieldAbsorb = Math.min(player.shield, damage);
          player.shield -= shieldAbsorb;
          damage -= shieldAbsorb;
        }
        
        if (damage > 0) {
          player.health -= damage;
          player.invulnerable = 60; // 1 second of invulnerability
        }

        objects.bullets.splice(bulletIndex, 1);
        createParticles(player.x + player.width / 2, player.y + player.height / 2, 8, '#ff0066');
        objects.screenShake += 5;

        if (player.health <= 0) {
          createExplosion(player.x + player.width / 2, player.y + player.height / 2, 60, '#ff0066');
          setGameState('gameOver');
        }
      }
    });

    // Collision detection - enemies vs player
    objects.enemies.forEach((enemy, enemyIndex) => {
      if (player.invulnerable > 0) return;
      
      if (checkCollision(enemy, player)) {
        let damage = enemy.type === 'kamikaze' ? 50 : 
                    enemy.type === 'boss' ? 40 : 30;
        
        if (player.shield > 0) {
          const shieldAbsorb = Math.min(player.shield, damage);
          player.shield -= shieldAbsorb;
          damage -= shieldAbsorb;
        }
        
        if (damage > 0) {
          player.health -= damage;
          player.invulnerable = 60;
        }

        // Destroy enemy on collision
        createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 
                       enemy.type === 'boss' ? 70 : 45, '#ff6600');
        objects.enemies.splice(enemyIndex, 1);
        objects.screenShake += 8;

        if (player.health <= 0) {
          createExplosion(player.x + player.width / 2, player.y + player.height / 2, 60, '#ff0066');
          setGameState('gameOver');
        }
      }
    });

    // Enhanced power-up collection
    objects.powerUps.forEach((powerUp, index) => {
      if (checkCollision(powerUp, player)) {
        powerUp.collected = true;
        
        switch (powerUp.type) {
          case 'health':
            player.health = Math.min(player.maxHealth, player.health + 40);
            break;
          case 'shield':
            player.shield = Math.min(player.maxShield, player.shield + 60);
            break;
          case 'energy':
            player.energy = Math.min(player.maxEnergy, player.energy + 50);
            break;
          case 'weapon':
            player.weaponLevel = Math.min(5, player.weaponLevel + 1);
            break;
          case 'multishot':
            player.weaponLevel = Math.max(player.weaponLevel, 2);
            break;
          case 'rapidfire':
            player.weaponLevel = Math.max(player.weaponLevel, 3);
            break;
        }
        
        createParticles(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2, 12, '#00ff00', 'energy');
        objects.powerUps.splice(index, 1);
      }
    });

    // Enhanced enemy spawning
    const spawnRate = 0.015 + wave * 0.003;
    if (Math.random() < spawnRate) {
      spawnEnemy();
    }

    // Wave progression
    if (objects.gameTime % 20000 === 0) {
      setWave(prev => prev + 1);
    }
  }, [gameState, wave, combo, comboTimer]);

  // Enhanced render function
  const renderGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Apply screen shake
    const shakeX = (Math.random() - 0.5) * gameObjects.current.screenShake;
    const shakeY = (Math.random() - 0.5) * gameObjects.current.screenShake;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Enhanced background
    const gradient = ctx.createRadialGradient(CANVAS_WIDTH/2, CANVAS_HEIGHT/2, 0, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, CANVAS_WIDTH);
    gradient.addColorStop(0, '#0a0a2a');
    gradient.addColorStop(0.5, '#1a0a3a');
    gradient.addColorStop(1, '#0a1a4a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw animated stars
    gameObjects.current.backgroundStars.forEach(star => {
      ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
      ctx.fillRect(star.x, star.y, 2, 2);
    });

    // Draw animated grid
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    const gridSize = 40;
    const offset = (gameObjects.current.gameTime * 0.02) % gridSize;
    
    for (let x = -offset; x < CANVAS_WIDTH; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }

    if (gameState !== 'playing') {
      ctx.restore();
      return;
    }

    const objects = gameObjects.current;

    // Draw explosions
    objects.explosions.forEach(explosion => {
      const alpha = explosion.life / explosion.maxLife;
      ctx.globalAlpha = alpha;
      
      // Outer ring
      ctx.strokeStyle = explosion.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
      ctx.stroke();
      
      // Inner glow
      ctx.fillStyle = explosion.color + '40';
      ctx.beginPath();
      ctx.arc(explosion.x, explosion.y, explosion.radius * 0.6, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.globalAlpha = 1;
    });

    // Draw particles with enhanced effects
    objects.particles.forEach(particle => {
      const alpha = particle.life / particle.maxLife;
      ctx.globalAlpha = alpha;
      
      if (particle.type === 'explosion') {
        ctx.fillStyle = particle.color;
        ctx.fillRect(particle.x - particle.size/2, particle.y - particle.size/2, particle.size, particle.size);
      } else if (particle.type === 'energy') {
        ctx.fillStyle = particle.color;
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = 10;
        ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = particle.color;
        ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
      }
      
      ctx.globalAlpha = 1;
    });

    // Draw player with enhanced effects
    const player = objects.player;
    
    // Player invulnerability flashing
    if (player.invulnerable === 0 || Math.floor(player.invulnerable / 5) % 2 === 0) {
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(player.x, player.y, player.width, player.height);
      
      // Enhanced player glow
      ctx.shadowColor = '#00ffff';
      ctx.shadowBlur = 15;
      ctx.fillStyle = 'rgba(0, 255, 255, 0.3)';
      ctx.fillRect(player.x - 3, player.y - 3, player.width + 6, player.height + 6);
      ctx.shadowBlur = 0;
      
      // Weapon level indicator
      if (player.weaponLevel > 1) {
        ctx.fillStyle = '#ffff00';
        for (let i = 0; i < player.weaponLevel - 1; i++) {
          ctx.fillRect(player.x + 5 + i * 8, player.y - 8, 6, 4);
        }
      }
    }

    // Enhanced shield indicator
    if (player.shield > 0) {
      const shieldAlpha = (player.shield / player.maxShield) * 0.6;
      ctx.strokeStyle = `rgba(0, 255, 255, ${shieldAlpha})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(player.x - 8, player.y - 8, player.width + 16, player.height + 16);
      ctx.setLineDash([]);
    }

    // Draw enemies with enhanced visuals
    objects.enemies.forEach(enemy => {
      let color = '';
      let glowColor = '';
      
      switch (enemy.type) {
        case 'fast':
          color = '#ff3366';
          glowColor = '#ff3366';
          break;
        case 'heavy':
          color = '#ff6600';
          glowColor = '#ff6600';
          break;
        case 'boss':
          color = '#ff00ff';
          glowColor = '#ff00ff';
          break;
        case 'kamikaze':
          color = '#ff0000';
          glowColor = '#ff0000';
          // Pulsing effect for kamikaze
          const pulse = Math.sin(gameObjects.current.gameTime * 0.1) * 0.3 + 0.7;
          ctx.globalAlpha = pulse;
          break;
        default:
          color = '#cc3399';
          glowColor = '#cc3399';
      }
      
      ctx.fillStyle = color;
      ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      
      // Enemy glow effect
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 12;
      ctx.fillStyle = color + '60';
      ctx.fillRect(enemy.x - 2, enemy.y - 2, enemy.width + 4, enemy.height + 4);
      ctx.shadowBlur = 0;
      
      // Health bar for bosses and heavy enemies
      if (enemy.type === 'boss' || enemy.type === 'heavy') {
        const healthPercent = enemy.health / enemy.maxHealth;
        ctx.fillStyle = 'rgba(255, 0, 0, 0.8)';
        ctx.fillRect(enemy.x, enemy.y - 8, enemy.width, 4);
        ctx.fillStyle = 'rgba(0, 255, 0, 0.8)';
        ctx.fillRect(enemy.x, enemy.y - 8, enemy.width * healthPercent, 4);
      }
      
      ctx.globalAlpha = 1;
    });

    // Draw bullets with enhanced trails
    objects.bullets.forEach(bullet => {
      // Draw trail
      bullet.trail.forEach((point, index) => {
        if (index === 0) return;
        ctx.globalAlpha = point.alpha * 0.5;
        ctx.fillStyle = bullet.color;
        const size = (bullet.width * point.alpha);
        ctx.fillRect(point.x - size/2, point.y - size/2, size, size);
      });
      
      ctx.globalAlpha = 1;
      ctx.fillStyle = bullet.color;
      ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
      
      // Bullet glow
      ctx.shadowColor = bullet.color;
      ctx.shadowBlur = 8;
      ctx.fillStyle = bullet.color + '80';
      ctx.fillRect(bullet.x - 1, bullet.y - 1, bullet.width + 2, bullet.height + 2);
      ctx.shadowBlur = 0;
    });

    // Draw power-ups with enhanced effects
    objects.powerUps.forEach(powerUp => {
      let color = '';
      switch (powerUp.type) {
        case 'health':
          color = '#ff0080';
          break;
        case 'shield':
          color = '#0080ff';
          break;
        case 'energy':
          color = '#80ff00';
          break;
        case 'weapon':
          color = '#ff8000';
          break;
        case 'multishot':
          color = '#ffff00';
          break;
        case 'rapidfire':
          color = '#ff4000';
          break;
      }
      
      // Pulsing effect
      const pulse = Math.sin(powerUp.pulsePhase) * 0.3 + 0.7;
      ctx.globalAlpha = pulse;
      
      const centerX = powerUp.x + powerUp.width / 2;
      const centerY = powerUp.y + powerUp.height / 2;
      const size = powerUp.width;
      
      // Enhanced glow background
      ctx.shadowColor = color;
      ctx.shadowBlur = 20;
      ctx.fillStyle = color + '40';
      ctx.fillRect(powerUp.x - 5, powerUp.y - 5, powerUp.width + 10, powerUp.height + 10);
      ctx.shadowBlur = 0;
      
      // Draw specific power-up icons
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      
      switch (powerUp.type) {
        case 'health':
          // Medical cross
          ctx.fillRect(centerX - 2, centerY - 10, 4, 20);
          ctx.fillRect(centerX - 10, centerY - 2, 20, 4);
          // Outer circle
          ctx.beginPath();
          ctx.arc(centerX, centerY, size/2 - 2, 0, Math.PI * 2);
          ctx.stroke();
          break;
          
        case 'shield':
          // Shield shape
          ctx.beginPath();
          ctx.moveTo(centerX, centerY - size/2 + 2);
          ctx.lineTo(centerX + size/3, centerY - size/4);
          ctx.lineTo(centerX + size/3, centerY + size/4);
          ctx.lineTo(centerX, centerY + size/2 - 2);
          ctx.lineTo(centerX - size/3, centerY + size/4);
          ctx.lineTo(centerX - size/3, centerY - size/4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Inner lines
          ctx.beginPath();
          ctx.moveTo(centerX - size/4, centerY - size/6);
          ctx.lineTo(centerX + size/4, centerY - size/6);
          ctx.moveTo(centerX - size/4, centerY);
          ctx.lineTo(centerX + size/4, centerY);
          ctx.moveTo(centerX - size/4, centerY + size/6);
          ctx.lineTo(centerX + size/4, centerY + size/6);
          ctx.stroke();
          break;
          
        case 'energy':
          // Lightning bolt
          ctx.beginPath();
          ctx.moveTo(centerX - 2, centerY - size/2 + 4);
          ctx.lineTo(centerX + 6, centerY - 2);
          ctx.lineTo(centerX + 2, centerY - 2);
          ctx.lineTo(centerX + 8, centerY + size/2 - 4);
          ctx.lineTo(centerX - 2, centerY + 2);
          ctx.lineTo(centerX + 2, centerY + 2);
          ctx.closePath();
          ctx.fill();
          // Energy sparks
          for (let i = 0; i < 4; i++) {
            const angle = (Math.PI * 2 * i) / 4 + powerUp.pulsePhase;
            const sparkX = centerX + Math.cos(angle) * (size/2 + 3);
            const sparkY = centerY + Math.sin(angle) * (size/2 + 3);
            ctx.fillRect(sparkX - 1, sparkY - 1, 2, 2);
          }
          break;
          
        case 'weapon':
          // Cannon/gun shape
          ctx.fillRect(centerX - 8, centerY - 2, 16, 4);
          ctx.fillRect(centerX - 4, centerY - 6, 8, 12);
          ctx.fillRect(centerX + 8, centerY - 1, 4, 2);
          // Muzzle flash
          ctx.fillStyle = '#ffff00';
          ctx.fillRect(centerX + 12, centerY - 3, 6, 2);
          ctx.fillRect(centerX + 12, centerY + 1, 6, 2);
          ctx.fillRect(centerX + 12, centerY - 1, 8, 2);
          break;
          
        case 'multishot':
          // Three arrows/bullets
          for (let i = -1; i <= 1; i++) {
            const offsetX = i * 6;
            // Arrow shaft
            ctx.fillRect(centerX + offsetX - 1, centerY - 8, 2, 16);
            // Arrow head
            ctx.beginPath();
            ctx.moveTo(centerX + offsetX, centerY - 10);
            ctx.lineTo(centerX + offsetX - 3, centerY - 6);
            ctx.lineTo(centerX + offsetX + 3, centerY - 6);
            ctx.closePath();
            ctx.fill();
          }
          // Spread indicator
          ctx.beginPath();
          ctx.arc(centerX, centerY + 6, 8, -Math.PI/3, -2*Math.PI/3, true);
          ctx.stroke();
          break;
          
        case 'rapidfire':
          // Multiple bullets with speed lines
          for (let i = 0; i < 3; i++) {
            const offsetY = i * 6 - 6;
            // Bullet
            ctx.fillRect(centerX - 1, centerY + offsetY - 4, 2, 8);
            // Speed lines
            ctx.fillRect(centerX - 8, centerY + offsetY - 1, 6, 1);
            ctx.fillRect(centerX - 6, centerY + offsetY + 1, 4, 1);
            ctx.fillRect(centerX - 4, centerY + offsetY - 2, 2, 1);
          }
          // Rate indicator
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(centerX, centerY, size/2 - 1, 0, Math.PI * 2);
          ctx.setLineDash([2, 2]);
          ctx.stroke();
          ctx.setLineDash([]);
          break;
      }
      
      ctx.globalAlpha = 1;
    });

    ctx.restore();
  }, [gameState]);

  // Game loop
  useEffect(() => {
    const gameLoop = () => {
      updateGame();
      renderGame();
    };

    const intervalId = setInterval(gameLoop, 1000 / 60);
    return () => clearInterval(intervalId);
  }, [updateGame, renderGame]);

  // Event listeners
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  // Start game
  const startGame = () => {
    gameObjects.current = {
      ...gameObjects.current,
      player: {
        x: CANVAS_WIDTH / 2 - 25,
        y: CANVAS_HEIGHT - 80,
        width: 50,
        height: 40,
        health: 100,
        maxHealth: 100,
        shield: 100,
        maxShield: 100,
        energy: 100,
        maxEnergy: 100,
        weaponLevel: 1,
        invulnerable: 0,
      },
      enemies: [],
      bullets: [],
      particles: [],
      powerUps: [],
      explosions: [],
      keys: {},
      lastShot: 0,
      gameTime: 0,
      screenShake: 0,
    };
    setScore(0);
    setWave(1);
    setCombo(0);
    setComboTimer(0);
    setGameState('playing');
  };

  const resetGame = () => {
    setGameState('menu');
    setScore(0);
    setWave(1);
    setCombo(0);
    setComboTimer(0);
  };

  const resumeGame = () => {
    setGameState('playing');
  };

  const player = gameObjects.current?.player;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex flex-col items-center justify-center p-4">
      {/* Enhanced animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -inset-10 opacity-20">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-cyan-500 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 right-1/2 w-96 h-96 bg-pink-500 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '3s' }}></div>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-5xl">
        {/* Enhanced title */}
        <div className="text-center mb-8">
          <h1 className="text-7xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4 animate-pulse">
            GALACTIC WARFARE
          </h1>
          <p className="text-cyan-300 text-xl font-mono">
            🚀 Elite Space Combat • Survive the Alien Invasion • Defend Humanity 🚀
          </p>
        </div>

        {/* Game Container */}
        <div className="relative mx-auto w-fit">
          {/* Enhanced HUD */}
          {gameState === 'playing' && player && (
            <div className="absolute -top-32 left-0 right-0 z-10">
              <div className="flex justify-between items-center bg-black/40 backdrop-blur-md border border-cyan-500/40 rounded-lg p-4 mx-4">
                <div className="flex space-x-8">
                  <div className="text-cyan-400 font-mono">
                    <div className="text-sm opacity-70">SCORE</div>
                    <div className="text-2xl font-bold">{score.toLocaleString()}</div>
                  </div>
                  <div className="text-purple-400 font-mono">
                    <div className="text-sm opacity-70">WAVE</div>
                    <div className="text-2xl font-bold">{wave}</div>
                  </div>
                  {combo > 0 && (
                    <div className="text-yellow-400 font-mono animate-pulse">
                      <div className="text-sm opacity-70">COMBO</div>
                      <div className="text-2xl font-bold">x{combo}</div>
                    </div>
                  )}
                  <div className="text-orange-400 font-mono">
                    <div className="text-sm opacity-70">WEAPON LV</div>
                    <div className="text-2xl font-bold">{player.weaponLevel}</div>
                  </div>
                </div>
                
                <div className="flex space-x-6">
                  {/* Hull Integrity */}
                  <div className="text-red-400 font-mono">
                    <div className="text-xs opacity-70 mb-1">HULL INTEGRITY</div>
                    <div className="w-32 h-3 bg-red-900/50 border border-red-500/50 rounded">
                      <div 
                        className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded transition-all duration-300"
                        style={{ width: `${(player.health / player.maxHealth) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs mt-1">{Math.ceil(player.health)}/{player.maxHealth}</div>
                  </div>
                  
                  {/* Shield Matrix */}
                  <div className="text-cyan-400 font-mono">
                    <div className="text-xs opacity-70 mb-1">SHIELD MATRIX</div>
                    <div className="w-32 h-3 bg-cyan-900/50 border border-cyan-500/50 rounded">
                      <div 
                        className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded transition-all duration-300"
                        style={{ width: `${(player.shield / player.maxShield) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs mt-1">{Math.ceil(player.shield)}/{player.maxShield}</div>
                  </div>
                  
                  {/* Power Core */}
                  <div className="text-green-400 font-mono">
                    <div className="text-xs opacity-70 mb-1">POWER CORE</div>
                    <div className="w-32 h-3 bg-green-900/50 border border-green-500/50 rounded">
                      <div 
                        className="h-full bg-gradient-to-r from-green-600 to-green-400 rounded transition-all duration-300"
                        style={{ width: `${(player.energy / player.maxEnergy) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs mt-1">{Math.ceil(player.energy)}/{player.maxEnergy}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Game Canvas */}
          <div className="relative">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="border-2 border-cyan-500/60 rounded-lg shadow-2xl shadow-cyan-500/30 bg-black"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
            />
            
            {/* Game State Overlays */}
            {gameState === 'menu' && (
              <div className="absolute inset-0 bg-black/85 backdrop-blur-sm border-2 border-cyan-500/60 rounded-lg flex items-center justify-center">
                <div className="text-center space-y-8">
                  <div className="text-5xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                    GALACTIC WARFARE
                  </div>
                  <div className="text-cyan-300 space-y-3">
                    <p className="font-mono text-lg">⚡ WASD/Arrow Keys - Navigate your starfighter</p>
                    <p className="font-mono text-lg">🚀 SPACE/ENTER - Fire plasma cannons</p>
                    <p className="font-mono text-lg">📱 Touch controls - Mobile compatible</p>
                    <p className="font-mono text-lg">🛡️ Collect power-ups to upgrade your arsenal</p>
                  </div>
                  <button
                    onClick={startGame}
                    className="px-12 py-4 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-bold text-xl rounded-lg border border-cyan-400/50 shadow-lg shadow-cyan-500/25 transition-all duration-300 transform hover:scale-105"
                  >
                    🚀 LAUNCH MISSION 🚀
                  </button>
                </div>
              </div>
            )}

            {gameState === 'paused' && (
              <div className="absolute inset-0 bg-black/85 backdrop-blur-sm border-2 border-yellow-500/60 rounded-lg flex items-center justify-center">
                <div className="text-center space-y-6">
                  <div className="text-4xl font-bold text-yellow-400">
                    MISSION PAUSED
                  </div>
                  <div className="flex space-x-4">
                    <button
                      onClick={resumeGame}
                      className="px-8 py-3 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-500 hover:to-blue-500 text-white font-bold rounded-lg border border-green-400/50 shadow-lg transition-all duration-300 transform hover:scale-105"
                    >
                      RESUME
                    </button>
                    <button
                      onClick={resetGame}
                      className="px-8 py-3 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white font-bold rounded-lg border border-gray-400/50 shadow-lg transition-all duration-300 transform hover:scale-105"
                    >
                      MAIN MENU
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {gameState === 'gameOver' && (
              <div className="absolute inset-0 bg-red-900/85 backdrop-blur-sm border-2 border-red-500/60 rounded-lg flex items-center justify-center">
                <div className="text-center space-y-8">
                  <div className="text-5xl font-bold text-red-400 animate-pulse">
                    MISSION FAILED
                  </div>
                  <div className="text-red-300 space-y-3">
                    <p className="text-3xl font-mono">Final Score: {score.toLocaleString()}</p>
                    <p className="text-xl font-mono">Waves Survived: {wave}</p>
                    {combo > 0 && <p className="text-xl font-mono text-yellow-400">Max Combo: x{combo}</p>}
                  </div>
                  <div className="flex space-x-6">
                    <button
                      onClick={startGame}
                      className="px-10 py-4 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-bold text-xl rounded-lg border border-red-400/50 shadow-lg shadow-red-500/25 transition-all duration-300 transform hover:scale-105"
                    >
                      🔄 RETRY MISSION
                    </button>
                    <button
                      onClick={resetGame}
                      className="px-10 py-4 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white font-bold text-xl rounded-lg border border-gray-400/50 shadow-lg transition-all duration-300 transform hover:scale-105"
                    >
                      📡 MAIN MENU
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Control Panel */}
        <div className="flex justify-center space-x-6 mt-8">
          {gameState !== 'playing' && gameState !== 'gameOver' && (
            <button
              onClick={startGame}
              className="px-10 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-lg rounded-lg border border-cyan-400/50 shadow-lg shadow-cyan-500/25 transition-all duration-300 transform hover:scale-105 font-mono"
            >
              🚀 DEPLOY FIGHTER
            </button>
          )}
          
          <button
            onClick={resetGame}
            className="px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-lg rounded-lg border border-purple-400/50 shadow-lg shadow-purple-500/25 transition-all duration-300 transform hover:scale-105 font-mono"
          >
            🔧 RESET SYSTEMS
          </button>
        </div>

        {/* Enhanced Instructions */}
        <div className="mt-12 text-center text-cyan-300/80 font-mono text-sm space-y-3">
          <p>🎯 Collect power-ups: Health ❤️ | Shield 🛡️ | Energy ⚡ | Weapons 🔫</p>
          <p>⚔️ Enemy Types: Basic 👾 | Fast 💨 | Heavy 🛡️ | Kamikaze 💥 | Boss 👑</p>
          <p>🏆 Build combos for massive score multipliers • ESC to pause</p>
          <p>🌟 Survive increasingly intense waves of alien invaders!</p>
        </div>
      </div>
    </div>
  );
}