class Rekenheld {
    constructor() {
        this.state = {
            playerName: '',
            mode: null, // 'add', 'subtract', 'multiply'
            score: 0,
            level: 1,
            progress: 0, // 0 to 10
            currentProblem: null,
            currentInput: ''
        };

        this.elements = {
            screens: {
                start: document.getElementById('start-screen'),
                game: document.getElementById('game-screen')
            },
            inputs: {
                name: document.getElementById('player-name')
            },
            displays: {
                name: document.getElementById('display-name'),
                score: document.getElementById('score-value'),
                level: document.getElementById('level-value'),
                rocket: document.getElementById('rocket'),
                planet: document.getElementById('planet'),
                num1: document.getElementById('num1'),
                num2: document.getElementById('num2'),
                operator: document.getElementById('operator'),
                answer: document.getElementById('answer-box'),
                feedback: document.getElementById('feedback'),
                visuals: document.getElementById('visual-support')
            }
        };

        this.soundManager = new SoundManager();
        this.init();
    }

    init() {
        // Mode selection listeners
        document.querySelectorAll('.btn-mode').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.soundManager.playClick();
                const name = this.elements.inputs.name.value.trim();
                if (!name) {
                    alert('Vul eerst je naam in, held!');
                    return;
                }
                this.startGame(name, e.target.dataset.mode);
            });
        });

        // Numpad listeners
        document.querySelectorAll('.num-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.soundManager.playClick();
                this.handleInput(e.target.innerText);
            });
        });
    }

    startGame(name, mode) {
        this.state.playerName = name;
        this.state.mode = mode;
        this.state.score = 0;
        this.state.level = 1;
        this.state.progress = 0;

        this.elements.displays.name.textContent = name;
        this.elements.displays.score.textContent = 0;
        this.updateProgressDisplay();

        this.elements.screens.start.classList.add('hidden');
        this.elements.screens.start.classList.remove('active');
        this.elements.screens.game.classList.remove('hidden');

        // Small delay to allow transition
        setTimeout(() => {
            this.elements.screens.game.classList.add('active');
            this.nextProblem();
        }, 100);
    }

    generateProblem() {
        let n1, n2, operatorSymbol;

        switch (this.state.mode) {
            case 'add':
                n1 = Math.floor(Math.random() * 10) + 1;
                n2 = Math.floor(Math.random() * 10) + 1;
                operatorSymbol = '+';
                break;
            case 'subtract':
                n1 = Math.floor(Math.random() * 10) + 5; // Ensure result is positive
                n2 = Math.floor(Math.random() * (n1 - 1)) + 1;
                operatorSymbol = '-';
                break;
            case 'multiply':
                n1 = Math.floor(Math.random() * 5) + 1; // Keep it simple for now
                n2 = Math.floor(Math.random() * 10) + 1;
                operatorSymbol = '×';
                break;
        }

        return { n1, n2, operatorSymbol };
    }

    nextProblem() {
        this.state.currentProblem = this.generateProblem();
        this.state.currentInput = '';
        this.updateDisplay();
        this.renderVisuals();
    }

    updateDisplay() {
        const { n1, n2, operatorSymbol } = this.state.currentProblem;
        this.elements.displays.num1.textContent = n1;
        this.elements.displays.num2.textContent = n2;
        this.elements.displays.operator.textContent = operatorSymbol;
        this.elements.displays.answer.textContent = '?';
        this.elements.displays.answer.classList.remove('filled');
        this.elements.displays.feedback.textContent = '';
        this.elements.displays.feedback.className = 'feedback-message';
    }

    renderVisuals() {
        const container = this.elements.displays.visuals;
        container.innerHTML = '';

        // Simple visual support: show dots for the first number
        // For multiplication, maybe show groups? Keeping it simple for now: just total items if add/sub

        let count = 0;
        if (this.state.mode === 'add') {
            count = this.state.currentProblem.n1 + this.state.currentProblem.n2;
        } else if (this.state.mode === 'subtract') {
            count = this.state.currentProblem.n1;
        } else {
            // For multiply, maybe don't show all dots to avoid clutter, or show groups
            // Let's show groups of dots
            count = 0; // TODO: Implement better visuals for multiply
        }

        // For now, let's just visualize the first number to help them count on?
        // Actually, for adding: show two groups. For subtracting: show one group.

        if (this.state.mode === 'add') {
            this.createDotGroup(this.state.currentProblem.n1, 'var(--primary)');
            // Add a separator or space?
            this.createDotGroup(this.state.currentProblem.n2, 'var(--accent)');
        } else if (this.state.mode === 'subtract') {
            this.createDotGroup(this.state.currentProblem.n1, 'var(--secondary)');
        } else {
            // Multiply: n1 groups of n2
            for (let i = 0; i < this.state.currentProblem.n1; i++) {
                this.createDotGroup(this.state.currentProblem.n2, 'var(--accent)', true);
            }
        }
    }

    createDotGroup(count, color, isGroup = false) {
        const group = document.createElement('div');
        group.style.display = 'flex';
        group.style.gap = '4px';
        if (isGroup) {
            group.style.marginRight = '10px';
            group.style.border = '1px dashed rgba(255,255,255,0.2)';
            group.style.padding = '4px';
            group.style.borderRadius = '8px';
        }

        for (let i = 0; i < count; i++) {
            const dot = document.createElement('div');
            dot.className = 'visual-item';
            dot.style.backgroundColor = color;
            group.appendChild(dot);
        }
        this.elements.displays.visuals.appendChild(group);
    }

    handleInput(value) {
        if (value === 'C') {
            this.state.currentInput = '';
        } else if (value === 'Go!') {
            this.checkAnswer();
            return;
        } else {
            if (this.state.currentInput.length < 3) {
                this.state.currentInput += value;
            }
        }

        this.elements.displays.answer.textContent = this.state.currentInput || '?';
        if (this.state.currentInput) {
            this.elements.displays.answer.classList.add('filled');
        } else {
            this.elements.displays.answer.classList.remove('filled');
        }
    }

    checkAnswer() {
        if (!this.state.currentInput) return;

        const input = parseInt(this.state.currentInput);
        let correct;
        const { n1, n2 } = this.state.currentProblem;

        switch (this.state.mode) {
            case 'add': correct = n1 + n2; break;
            case 'subtract': correct = n1 - n2; break;
            case 'multiply': correct = n1 * n2; break;
        }

        if (input === correct) {
            this.handleCorrect();
        } else {
            this.handleWrong();
        }
    }

    handleCorrect() {
        this.state.score += 10;
        this.state.progress++;

        this.elements.displays.score.textContent = this.state.score;
        this.elements.displays.feedback.textContent = 'Goed zo! 🎉';
        this.elements.displays.feedback.classList.add('correct');
        this.elements.displays.feedback.classList.add('pop');

        this.updateProgressDisplay();
        this.soundManager.playSuccess();
        this.fireConfetti();

        if (this.state.progress >= 10) {
            setTimeout(() => this.handleLevelUp(), 1000);
        } else {
            setTimeout(() => {
                this.elements.displays.feedback.classList.remove('pop');
                this.nextProblem();
            }, 1500);
        }
    }

    updateProgressDisplay() {
        const percentage = (this.state.progress / 10) * 90; // Max 90% to not overlap planet too much
        this.elements.displays.rocket.style.left = `${percentage}%`;
        this.elements.displays.level.textContent = this.state.level;

        // Change planet emoji based on level
        const planets = ['🪐', '🌍', '🌕', '🌞', '⭐', '🌌'];
        this.elements.displays.planet.textContent = planets[(this.state.level - 1) % planets.length];
    }

    handleLevelUp() {
        this.state.level++;
        this.state.progress = 0;

        // Big celebration
        this.fireConfetti();
        setTimeout(() => this.fireConfetti(), 500);

        this.elements.displays.feedback.textContent = `Niveau ${this.state.level} bereikt! 🚀`;
        this.soundManager.playSuccess(); // Maybe a longer sound?

        setTimeout(() => {
            this.updateProgressDisplay();
            this.elements.displays.feedback.classList.remove('pop');
            this.nextProblem();
        }, 2500);
    }

    handleWrong() {
        this.elements.displays.feedback.textContent = 'Probeer het nog eens...';
        this.elements.displays.feedback.classList.add('wrong');
        this.elements.displays.game.classList.add('shake');

        this.soundManager.playError();

        setTimeout(() => {
            this.elements.displays.game.classList.remove('shake');
        }, 400);

        this.state.currentInput = '';
        this.elements.displays.answer.textContent = '?';
        this.elements.displays.answer.classList.remove('filled');
    }

    fireConfetti() {
        const count = 100;
        const defaults = {
            origin: { y: 0.7 },
            zIndex: 9999
        };

        function fire(particleRatio, opts) {
            confetti(Object.assign({}, defaults, opts, {
                particleCount: Math.floor(count * particleRatio)
            }));
        }

        fire(0.25, { spread: 26, startVelocity: 55 });
        fire(0.2, { spread: 60 });
        fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
        fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
        fire(0.1, { spread: 120, startVelocity: 45 });
    }
}

class SoundManager {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }

    playTone(freq, type, duration) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playClick() {
        this.playTone(600, 'sine', 0.1);
    }

    playSuccess() {
        if (this.ctx.state === 'suspended') this.ctx.resume();

        const now = this.ctx.currentTime;

        // Arpeggio
        [440, 554, 659, 880].forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.1);

            gain.gain.setValueAtTime(0.1, now + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.5);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.5);
        });
    }

    playError() {
        if (this.ctx.state === 'suspended') this.ctx.resume();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + 0.3);

        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.3);
    }
}

// Load canvas-confetti from CDN
const script = document.createElement('script');
script.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js';
document.head.appendChild(script);

// Start the app
window.addEventListener('DOMContentLoaded', () => {
    // Wait for confetti to load
    script.onload = () => {
        new Rekenheld();
    };
});
