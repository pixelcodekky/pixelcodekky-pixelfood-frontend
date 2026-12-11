import { LazyMotion } from 'framer-motion';
import type { ReactNode } from 'react';

const loadFeatures = () => import('./motionFeatures').then((mod) => mod.default);

/**
 * Animations use `m.*` components (not `motion.*`); their features load lazily here.
 * `strict` makes an accidental `motion.*` throw, since it would pull the full bundle back in.
 */
export const MotionProvider = ({ children }: { children: ReactNode }) => (
    <LazyMotion features={loadFeatures} strict>
        {children}
    </LazyMotion>
);
