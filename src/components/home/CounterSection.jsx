import React, { useEffect, useRef, useState } from "react";
import styles from "./CounterSection.module.css";

const counterData = [
    { num: 2999, suffix: "+", text: "ACTIVE CUSTOMERS" },
    { num: 99, suffix: "+", text: "CREATIVE PROJECTS" },
    { num: 99, suffix: "+", text: "DIGITAL PRODUCTS" },
    { num: 99, suffix: "+", text: "SUCCESS SOLUTIONS" },
];

const CountUpNumber = ({ target, duration = 2000, suffix = "" }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let startTime = null;
        let animationFrameId;

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / duration, 1);
            const currentVal = Math.floor(target * percentage);

            setCount(currentVal);

            if (progress < duration) {
                animationFrameId = requestAnimationFrame(animate);
            } else {
                setCount(target);
            }
        };

        animationFrameId = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrameId);
    }, [target, duration]);

    return (
        <h1 className={styles.animatedNumber}>
            {count}{suffix}
        </h1>
    );
};

export const CounterSection = ({ className = "" }) => {
    const [isVisible, setIsVisible] = useState(false);
    const sectionRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        const currentSection = sectionRef.current;
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsVisible(true);
                        if (currentSection) observer.unobserve(currentSection);
                    }
                });
            },
            { threshold: 0.3 }
        );

        if (currentSection) {
            observer.observe(currentSection);
        }

        return () => {
            if (currentSection) {
                observer.unobserve(currentSection);
            }
        };
    }, []);

    useEffect(() => {
        const section = sectionRef.current;
        const canvas = canvasRef.current;
        if (!section || !canvas) return;

        const ctx = canvas.getContext("2d");
        const CONFIG = {
            dotCount: 18,
            dotRadius: 2.5,
            speed: 0.35,
            maxDist: 150,
            lineWidth: 1,
            maxLineAlpha: 0.8,
        };

        let width = 0;
        let height = 0;
        let dots = [];
        let animationId = null;

        const createDots = (w, h) => {
            const list = [];
            const usableW = Math.max(1, w - CONFIG.dotRadius * 2);
            const usableH = Math.max(1, h - CONFIG.dotRadius * 2);
            const bandH = usableH / CONFIG.dotCount;

            for (let i = 0; i < CONFIG.dotCount; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = CONFIG.speed * (0.6 + Math.random() * 0.8);
                list.push({
                    x: CONFIG.dotRadius + Math.random() * usableW,
                    y: CONFIG.dotRadius + bandH * (i + Math.random()),
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                });
            }
            return list;
        };

        const resizeCanvas = () => {
            const rect = section.getBoundingClientRect();
            const newWidth = Math.floor(rect.width);
            const newHeight = Math.floor(rect.height);
            if (newWidth <= 0 || newHeight <= 0) return;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = newWidth * dpr;
            canvas.height = newHeight * dpr;
            canvas.style.width = `${newWidth}px`;
            canvas.style.height = `${newHeight}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const prevWidth = width;
            const prevHeight = height;
            width = newWidth;
            height = newHeight;

            if (dots.length === 0) {
                dots = createDots(width, height);
            } else if (prevWidth > 0 && prevHeight > 0) {
                const scaleX = width / prevWidth;
                const scaleY = height / prevHeight;
                for (let i = 0; i < dots.length; i++) {
                    dots[i].x = Math.min(Math.max(dots[i].x * scaleX, CONFIG.dotRadius), width - CONFIG.dotRadius);
                    dots[i].y = Math.min(Math.max(dots[i].y * scaleY, CONFIG.dotRadius), height - CONFIG.dotRadius);
                }
            }
        };

        const draw = () => {
            if (width <= 0 || height <= 0) return;
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < dots.length; i++) {
                for (let j = i + 1; j < dots.length; j++) {
                    const dx = dots[i].x - dots[j].x;
                    const dy = dots[i].y - dots[j].y;
                    const dist = Math.hypot(dx, dy);

                    if (dist < CONFIG.maxDist) {
                        const alpha = (1 - dist / CONFIG.maxDist) * CONFIG.maxLineAlpha;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                        ctx.lineWidth = CONFIG.lineWidth;
                        ctx.moveTo(dots[i].x, dots[i].y);
                        ctx.lineTo(dots[j].x, dots[j].y);
                        ctx.stroke();
                    }
                }
            }

            ctx.fillStyle = "#ffffff";
            for (let i = 0; i < dots.length; i++) {
                ctx.beginPath();
                ctx.arc(dots[i].x, dots[i].y, CONFIG.dotRadius, 0, Math.PI * 2);
                ctx.fill();
            }
        };

        const update = () => {
            for (let i = 0; i < dots.length; i++) {
                const d = dots[i];
                d.x += d.vx;
                d.y += d.vy;

                if (d.x <= CONFIG.dotRadius) {
                    d.x = CONFIG.dotRadius;
                    d.vx *= -1;
                } else if (d.x >= width - CONFIG.dotRadius) {
                    d.x = width - CONFIG.dotRadius;
                    d.vx *= -1;
                }

                if (d.y <= CONFIG.dotRadius) {
                    d.y = CONFIG.dotRadius;
                    d.vy *= -1;
                } else if (d.y >= height - CONFIG.dotRadius) {
                    d.y = height - CONFIG.dotRadius;
                    d.vy *= -1;
                }
            }
        };

        const animate = () => {
            update();
            draw();
            animationId = requestAnimationFrame(animate);
        };

        resizeCanvas();
        draw();
        animationId = requestAnimationFrame(animate);

        const resizeObserver = new ResizeObserver(() => {
            resizeCanvas();
            draw();
        });
        resizeObserver.observe(section);

        return () => {
            if (animationId) cancelAnimationFrame(animationId);
            resizeObserver.disconnect();
        };
    }, []);

    return (
        <section ref={sectionRef} className={`${styles.wrapperOne} ${className}`}>
            <canvas ref={canvasRef} className={styles.particlesCanvas} />
            <div className={styles.container}>
                {isVisible &&
                    counterData.map((val, index) => (
                        <div className={styles.box} key={index}>
                            <CountUpNumber target={val.num} suffix={val.suffix} duration={99 * 25} />
                            <p className={styles.label}>{val.text}</p>
                        </div>
                    ))}
            </div>
        </section>
    );
};