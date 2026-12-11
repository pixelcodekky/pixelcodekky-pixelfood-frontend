import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SearchResultList from './SearchResultList';

const results = [
    { value: 'Tampines Hub', key: 'a', full_value: 'Tampines Hub, Singapore', lat: 1, lng: 2 },
    { value: 'Jewel', key: 'b', full_value: 'Jewel Changi Airport, Singapore', lat: 3, lng: 4 },
];

describe('SearchResultList', () => {
    it('lists suggestions with Mapbox attribution and selects on click', async () => {
        const handler = vi.fn();
        render(<SearchResultList results={results} handler={handler} />);

        expect(screen.getByText('Powered by Mapbox')).toBeInTheDocument();
        await userEvent.click(screen.getByText('Jewel Changi Airport, Singapore'));
        expect(handler).toHaveBeenCalledWith(results[1]);
    });

    it('renders nothing without results', () => {
        const { container } = render(<SearchResultList results={[]} handler={vi.fn()} />);
        expect(container).toBeEmptyDOMElement();
    });
});
