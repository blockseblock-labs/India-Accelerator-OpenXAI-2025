import React, { useEffect, useRef } from 'react';

const GamePage = () => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        // Set canvas dimensions
        canvas.width = 400;
        canvas.height = 300;

        // Game loop
        const gameLoop = () => {
            context.clearRect(0, 0, canvas.width, canvas.height);
            // Add game rendering logic here

            requestAnimationFrame(gameLoop);
        };

        gameLoop();

        // Cleanup on component unmount
        return () => {
            cancelAnimationFrame(gameLoop);
        };
    }, []);

    return (
        <div>
            <h1>Game Page</h1>
            <canvas ref={canvasRef} id="gameCanvas" />
            <div>
                <button onClick={() => {/* Start game logic */}}>Start</button>
                <button onClick={() => {/* Reset game logic */}}>Reset</button>
            </div>
        </div>
    );
};

export default GamePage;