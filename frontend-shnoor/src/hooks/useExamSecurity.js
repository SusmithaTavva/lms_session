import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';



const useExamSecurity = (onAutoSubmit) => {
    const [violationCount, setViolationCount] = useState(0);

    const MAX_VIOLATIONS = 3;

    // 1. Tab Switching & Window Blur Detection
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                handleViolation();
            }
        };

        const handleWindowBlur = () => {
            handleViolation();
        };

        const handleViolation = () => {
            console.log("Exam Violation Detected!");
            setViolationCount(prev => {
                const newCount = prev + 1;
                console.log(`Violation count updating: ${prev} -> ${newCount}`);

                if (newCount < MAX_VIOLATIONS) {
                    toast.error(`Warning: Tab switching is monitored! (${newCount}/${MAX_VIOLATIONS})`, {
                        duration: 4000,
                    });
                } else if (newCount === MAX_VIOLATIONS) {
                    toast.error("Max violations reached. Submitting exam...", {
                        duration: 5000,
                    });
                    onAutoSubmit();
                }

                return newCount;
            });
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("blur", handleWindowBlur);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("blur", handleWindowBlur);
        };
    }, [onAutoSubmit]);


    // 2. Fullscreen Enforcement
    const triggerFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                if (document.documentElement.requestFullscreen) {
                    await document.documentElement.requestFullscreen();
                } else if (document.documentElement.mozRequestFullScreen) { /* Firefox */
                    await document.documentElement.mozRequestFullScreen();
                } else if (document.documentElement.webkitRequestFullscreen) { /* Chrome, Safari & Opera */
                    await document.documentElement.webkitRequestFullscreen();
                } else if (document.documentElement.msRequestFullscreen) { /* IE/Edge */
                    await document.documentElement.msRequestFullscreen();
                }
            }
        } catch (err) {
            console.warn("Fullscreen request failed:", err);
            toast.error("Please click 'Start Exam' to enable fullscreen mode.");
        }
    };

    // Attempt on mount (might fail, but worth a try)
    useEffect(() => {
        triggerFullscreen();
    }, []);


    // 3. Clipboard & Context Menu Blockers
    const preventAction = useCallback((e, message) => {
        e.preventDefault();
        toast.error(message, {
            id: 'security-toast' 
        });
    }, []);

    const securityHandlers = {
        onCopy: (e) => preventAction(e, 'Copying is disabled during the exam'),
        onCut: (e) => preventAction(e, 'Cutting is disabled during the exam'),
        onPaste: (e) => preventAction(e, 'Pasting is disabled during the exam'),
        onContextMenu: (e) => preventAction(e, 'Right-click is disabled during the exam'),
    };

    return {
        violationCount,
        securityHandlers,
        triggerFullscreen
    };
};

export default useExamSecurity;
