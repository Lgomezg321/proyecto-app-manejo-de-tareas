'use client';

import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

interface ConfettiCelebrationProps {
    trigger: boolean;
    onComplete?: () => void;
}

export function ConfettiCelebration({ trigger, onComplete }: ConfettiCelebrationProps) {
    const hasTriggered = useRef(false);

    useEffect(() => {
        if (trigger && !hasTriggered.current) {
            hasTriggered.current = true;

            const duration = 3000;
            const animationEnd = Date.now() + duration;
            const colors = ['#8B5CF6', '#06B6D4', '#EC4899', '#10B981', '#F59E0B'];

            const frame = () => {
                confetti({
                    particleCount: 5,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 },
                    colors: colors,
                });
                confetti({
                    particleCount: 5,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 },
                    colors: colors,
                });

                if (Date.now() < animationEnd) {
                    requestAnimationFrame(frame);
                } else {
                    hasTriggered.current = false;
                    onComplete?.();
                }
            };

            // Initial burst
            confetti({
                particleCount: 100,
                spread: 100,
                origin: { y: 0.6 },
                colors: colors,
            });

            frame();
        }
    }, [trigger, onComplete]);

    return null;
}
