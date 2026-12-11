import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MotionProvider } from './MotionProvider';
import { Presence } from './Presence';

const renderPresence = (show: boolean) =>
    render(
        <MotionProvider>
            <Presence show={show}>
                <p>Basket bar</p>
            </Presence>
        </MotionProvider>,
    );

describe('Presence', () => {
    it('renders nothing while hidden', () => {
        renderPresence(false);
        expect(screen.queryByText('Basket bar')).not.toBeInTheDocument();
    });

    it('shows the content when show turns true', () => {
        const { rerender } = renderPresence(false);
        rerender(
            <MotionProvider>
                <Presence show>
                    <p>Basket bar</p>
                </Presence>
            </MotionProvider>,
        );
        expect(screen.getByText('Basket bar')).toBeInTheDocument();
    });

    it('removes the content after its exit animation', async () => {
        const { rerender } = renderPresence(true);
        expect(screen.getByText('Basket bar')).toBeInTheDocument();
        rerender(
            <MotionProvider>
                <Presence show={false}>
                    <p>Basket bar</p>
                </Presence>
            </MotionProvider>,
        );
        await waitFor(() => expect(screen.queryByText('Basket bar')).not.toBeInTheDocument());
    });
});
