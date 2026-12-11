import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ImageWithFallback } from './ImageWithFallback';

describe('ImageWithFallback', () => {
    it('renders the image for a real URL', () => {
        render(<ImageWithFallback src="https://cdn.example.com/a.jpg" alt="Laksa House" />);
        expect(screen.getByRole('img', { name: 'Laksa House' })).toHaveAttribute(
            'src',
            'https://cdn.example.com/a.jpg',
        );
    });

    it.each(['', undefined, 'https://placehold.co/1600x400', 'https://dummyimage.com/800x400'])(
        'shows the fallback tile for %s',
        (src) => {
            render(<ImageWithFallback src={src} alt="Laksa House" />);
            const img = screen.getByRole('img', { name: 'Laksa House' });
            expect(img.tagName).toBe('DIV');
        },
    );

    it('switches to the fallback when the image fails to load', () => {
        render(<ImageWithFallback src="https://cdn.example.com/broken.jpg" alt="Laksa House" />);
        fireEvent.error(screen.getByRole('img', { name: 'Laksa House' }));
        expect(screen.getByRole('img', { name: 'Laksa House' }).tagName).toBe('DIV');
    });
});
