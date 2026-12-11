import { m } from 'framer-motion';
import React from 'react';

type Props = {
    children: React.ReactNode;
};

const animations = {
    initial: { opacity: 0 },
    animate: {
        opacity: 1,
    },
    exit: {
        opacity: 0,
    },
};

// Motion scale: UI feedback 0.15–0.2 s, page transitions 0.3 s.
const pageTransition = {
    duration: 0.3,
    ease: [0.04, 0.62, 0.23, 0.98],
};

export const AnimatedPage = ({ children }: Props) => {
    return (
        <m.div
            variants={animations}
            initial="initial"
            animate="animate"
            exit={'exit'}
            transition={pageTransition}
        >
            {children}
        </m.div>
    );
};

const animationscale = {
    initial: { opacity: 0, scale: 0.5 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.5 },
};

export const AnimatedCard = ({ children }: Props) => {
    return (
        <m.div
            variants={animationscale}
            initial="initial"
            animate="animate"
            exit={'exit'}
            transition={{ duration: 0.2, delay: 0 }}
        >
            {children}
        </m.div>
    );
};

const loadinganimate = {
    initial: { opacity: 0 },
    animate: { opacity: 1, rotate: [0, 180, 180] },
    exit: { opacity: 0 },
};

export const LoadingAnimation = ({ children }: Props) => {
    return (
        <m.div
            className="flex flex-row justify-center h-[20px] w-[20px]"
            animate="animate"
            variants={loadinganimate}
            transition={{ duration: 1, repeat: Infinity, repeatDelay: 0.3, type: 'spring' }}
        >
            {children}
        </m.div>
    );
};

export const HoverItem = ({ children }: Props) => {
    return (
        <m.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 1 }}>
            {children}
        </m.div>
    );
};

const accordionVariants = {
    open: { opacity: 1, height: 'auto' },
    collapsed: { opacity: 0, height: 0 },
};

export const AccordionAnimation = ({ children }: Props) => {
    return (
        <m.div
            key="content"
            variants={accordionVariants}
            initial="collapsed"
            animate="open"
            exit="collapsed"
            transition={{ duration: 0.2, ease: [0.04, 0.62, 0.23, 0.98] }}
        >
            {children}
        </m.div>
    );
};
