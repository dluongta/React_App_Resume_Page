import React, { useState, useEffect } from 'react';
import './SplitFlapLog.css';

const Flap = ({ char, isStatic = false }) => {
    const [flapState, setFlapState] = useState({
        current: char,
        previous: char,
        flipId: 0,
        isFlipping: false,
    });

    if (char !== flapState.current) {
        setFlapState({
            current: char,
            previous: isStatic ? char : flapState.current,
            flipId: isStatic ? flapState.flipId : flapState.flipId + 1,
            isFlipping: !isStatic,
        });
    }

    const handleAnimationEnd = (finishedFlipId) => {
        setFlapState((prev) => {
            if (prev.flipId !== finishedFlipId) return prev;
            return {
                ...prev,
                previous: prev.current,
                isFlipping: false,
            };
        });
    };

    const { current, previous, flipId, isFlipping } = flapState;

    return (
        <div className={`split-flap ${isStatic ? 'static-text' : ''}`}>
            <div className="half top">
                <span>{current}</span>
            </div>

            <div className="half bottom">
                <span>{isFlipping ? previous : current}</span>
            </div>

            {isFlipping && (
                <>
                    <div key={`top-${flipId}`} className="half top flap-top">
                        <span>{previous}</span>
                    </div>
                    <div
                        key={`bottom-${flipId}`}
                        className="half bottom flap-bottom"
                        onAnimationEnd={() => handleAnimationEnd(flipId)}
                    >
                        <span>{current}</span>
                    </div>
                </>
            )}
        </div>
    );
};

export default function SplitFlapLog({ className = "" }) {
    const words = ["USER", "SERVICE", "DEPLOYMENT", "REQUEST", "LOG"];
    const [counters, setCounters] = useState([2000, 2000, 2000, 2000, 2000]);

    useEffect(() => {
        const interval = setInterval(() => {
            setCounters((prev) => prev.map((c) => c + 1));
        }, 500);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className={`split-flap-wrapper ${className}`}>
            <div id="board">
                {words.map((word, rowIndex) => {
                    const numStr = counters[rowIndex].toString().padStart(6, '0');

                    return (
                        <div className="row" key={`row-${rowIndex}`}>
                            <div className="word-group">
                                {word.split('').map((char, i) => (
                                    <Flap key={`word-${rowIndex}-${i}`} char={char} isStatic={true} />
                                ))}
                            </div>

                            <div className="number-group">
                                {numStr.split('').map((char, i) => (
                                    <Flap key={`num-${rowIndex}-${i}`} char={char} />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}