import { useEffect, useState } from 'react';

export default function useAutoClearMessage(message, setMessage, fadeDuration = 500, removeDelay = 900) {
    const [showMessage, setShowMessage] = useState(false);

    useEffect(() => {
        if (message) {
            setShowMessage(true);

            const fadeTimer = setTimeout(() => setShowMessage(false), fadeDuration);
            const removeTimer = setTimeout(() => setMessage(''), removeDelay);

            return () => {
                clearTimeout(fadeTimer);
                clearTimeout(removeTimer);
            };
        }
    }, [message, setMessage, fadeDuration, removeDelay]);

    return showMessage;
}
