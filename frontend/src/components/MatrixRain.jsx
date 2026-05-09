import React, { useEffect, useRef } from "react";

// Canvas-based Matrix Rain effect
const MatrixRain = ({ className = "" }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");

        let animationId;
        let resizeTimer;

        const chars = "01 アカサタナハマヤラワABCDEFGHIJKLMNOPQRSTUVWXYZ#@$%&*".split("");
        const fontSize = 14;
        let columns = 0;
        let drops = [];

        const setup = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
            columns = Math.floor(canvas.width / fontSize);
            drops = new Array(columns).fill(1).map(() => Math.random() * -50);
        };
        setup();

        const onResize = () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(setup, 120);
        };
        window.addEventListener("resize", onResize);

        const draw = () => {
            ctx.fillStyle = "rgba(5, 5, 5, 0.08)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;

            for (let i = 0; i < drops.length; i++) {
                const text = chars[Math.floor(Math.random() * chars.length)];
                const x = i * fontSize;
                const y = drops[i] * fontSize;

                // head character (brighter)
                ctx.fillStyle = Math.random() > 0.975 ? "#00F0FF" : "#00FF41";
                ctx.fillText(text, x, y);

                if (y > canvas.height && Math.random() > 0.975) {
                    drops[i] = 0;
                }
                drops[i] += 0.6;
            }
            animationId = requestAnimationFrame(draw);
        };
        draw();

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener("resize", onResize);
            clearTimeout(resizeTimer);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className={`absolute inset-0 w-full h-full ${className}`}
            data-testid="matrix-rain-canvas"
        />
    );
};

export default MatrixRain;
