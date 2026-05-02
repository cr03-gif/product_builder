document.addEventListener('DOMContentLoaded', () => {
    const minInput = document.getElementById('min');
    const maxInput = document.getElementById('max');
    const startBtn = document.getElementById('start-btn');
    const canvasContainer = document.getElementById('canvas-container');
    const resultsList = document.getElementById('results-list');

    const { Engine, Render, Runner, World, Bodies, Composite, Events } = Matter;

    let engine;
    let render;
    let runner;

    const setup = () => {
        // Clear previous simulation
        if (render) {
            Render.stop(render);
            World.clear(engine.world);
            Engine.clear(engine);
            render.canvas.remove();
        }
        resultsList.innerHTML = '';

        engine = Engine.create();
        const world = engine.world;

        render = Render.create({
            element: canvasContainer,
            engine: engine,
            options: {
                width: canvasContainer.clientWidth,
                height: 400,
                wireframes: false,
                background: '#f8f9fa'
            }
        });

        Render.run(render);
        runner = Runner.create();
        Runner.run(runner, engine);

        // Boundaries
        const wallOptions = { isStatic: true, render: { fillStyle: '#ccc' } };
        World.add(world, [
            Bodies.rectangle(canvasContainer.clientWidth / 2, 400, canvasContainer.clientWidth, 20, wallOptions), // bottom
            Bodies.rectangle(0, 200, 20, 400, wallOptions), // left
            Bodies.rectangle(canvasContainer.clientWidth, 200, 20, 400, wallOptions) // right
        ]);

        // Obstacles (pegs)
        const pegs = [];
        for (let i = 0; i < 7; i++) {
            for (let j = 0; j < 10; j++) {
                if (j % 2 === (i % 2 === 0 ? 1 : 0)) continue;
                const x = (canvasContainer.clientWidth / 10) * j + (canvasContainer.clientWidth / 20);
                const y = 50 + i * 50;
                pegs.push(Bodies.circle(x, y, 5, { isStatic: true, render: { fillStyle: '#aaa' } }));
            }
        }
        World.add(world, pegs);
    };

    const startSimulation = () => {
        setup();

        const min = parseInt(minInput.value);
        const max = parseInt(maxInput.value);

        if (isNaN(min) || isNaN(max) || min >= max) {
            alert('Please enter a valid number range.');
            return;
        }

        const numbers = [];
        for (let i = min; i <= max; i++) {
            numbers.push(i);
        }

        // Shuffle numbers before creating balls
        for (let i = numbers.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
        }

        const balls = numbers.map(number => {
            const x = Math.random() * (canvasContainer.clientWidth - 40) + 20;
            const ball = Bodies.circle(x, 10, 12, {
                restitution: 0.8,
                friction: 0.1,
                render: {
                    fillStyle: `hsl(${Math.random() * 360}, 70%, 60%)`,
                },
                label: String(number)
            });
            Matter.Body.setMass(ball, ball.mass * 1.5)
            return ball;
        });

        World.add(engine.world, balls);

        const finishedBalls = new Set();

        Events.on(engine, 'collisionStart', (event) => {
            const pairs = event.pairs;
            pairs.forEach(pair => {
                const { bodyA, bodyB } = pair;
                const checkAndAddResult = (ball) => {
                    if (ball.position.y > 380 && !finishedBalls.has(ball.label)) {
                        finishedBalls.add(ball.label);
                        const li = document.createElement('li');
                        li.textContent = ball.label;
                        resultsList.appendChild(li);
                    }
                };

                if(bodyA.isStatic && bodyA.position.y > 380) {
                    checkAndAddResult(bodyB)
                }
                if(bodyB.isStatic && bodyB.position.y > 380) {
                    checkAndAddResult(bodyA)
                }
            });
        });
    };

    startBtn.addEventListener('click', startSimulation);

    // Initial setup
    setup();
});
