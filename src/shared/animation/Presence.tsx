import { AnimatePresence, m } from 'framer-motion';
import type { ReactNode } from 'react';
import { MOTION } from './tokens';

type Props = {
    show: boolean;
    children: ReactNode;
    className?: string;
    /**
     * Vertical offset it slides from/to, e.g. 4 (px) or '100%' (a bottom bar).
     * Keep 0 when the content holds `position: fixed` children: a transform re-anchors them.
     */
    y?: number | string;
};

/**
 * Shows and hides `children` with a fade (+ optional slide), keeping them mounted until the exit
 * animation ends. Use instead of `{show && …}` wherever hiding should be smooth. No animation on
 * the first render, so content that is already there when the page loads doesn't flash.
 */
export const Presence = ({ show, children, className, y = 0 }: Props) => (
    <AnimatePresence initial={false}>
        {show && (
            <m.div
                key="presence"
                className={className}
                initial={{ opacity: 0, y }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y }}
                transition={{ duration: MOTION.base, ease: MOTION.ease }}
            >
                {children}
            </m.div>
        )}
    </AnimatePresence>
);
