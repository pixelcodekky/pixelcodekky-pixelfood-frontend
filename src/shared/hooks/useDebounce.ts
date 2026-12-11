import { useRef, useState } from 'react';

type Timer = ReturnType<typeof setTimeout>;
type handler = (...args: never[]) => void;

/** Debounces calls to `func`; exposes a loading flag while a call is pending. */
export const useDebounce = <Func extends handler>(func: Func, delay = 1000) => {
    const [timer, setTimer] = useState<Timer>();
    const [isLoading, setIsLoading] = useState(false);
    const timerRef = useRef<Timer | undefined>(timer);

    const debounceFunction = ((...args: Parameters<Func>) => {
        setIsLoading(true);
        clearTimeout(timerRef.current);
        const newTimer = setTimeout(() => {
            func(...args);
            setIsLoading(false);
        }, delay);
        timerRef.current = newTimer;
        setTimer(newTimer);
    }) as Func;

    const clearDebounce = () => {
        clearTimeout(timerRef.current);
        timerRef.current = undefined;
        setTimer(undefined);
        setIsLoading(false);
    };

    return {
        debounceFunction,
        clearDebounce,
        isLoading,
        setTimer: setTimer as React.Dispatch<React.SetStateAction<Timer | undefined>>,
    };
};
