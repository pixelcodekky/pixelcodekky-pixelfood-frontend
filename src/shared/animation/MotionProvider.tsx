import { LazyMotion, MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';
import { MOTION } from './tokens';

const loadFeatures = () => import('./motionFeatures').then((mod) => mod.default);

/**
 * Animations use `m.*` components (not `motion.*`); their features load lazily here.
 * `strict` makes an accidental `motion.*` throw, since it would pull the full bundle back in.
 * `MotionConfig` sets the app-wide defaults: token duration/easing, and no motion when the user
 * prefers reduced motion.
 */
export const MotionProvider = ({ children }: { children: ReactNode }) => (
    <LazyMotion features={loadFeatures} strict>
        <MotionConfig
            reducedMotion="user"
            transition={{ duration: MOTION.base, ease: MOTION.ease }}
        >
            {children}
        </MotionConfig>
    </LazyMotion>
);
