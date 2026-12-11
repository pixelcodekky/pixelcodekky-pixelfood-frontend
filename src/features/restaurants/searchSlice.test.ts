import { describe, expect, it } from 'vitest';
import type { SearchState } from '@/types';
import {
    dataPage,
    dataResetSearch,
    dataSearchQuery,
    dataSelectedCuisines,
    dataSortOption,
    searchPageReducer,
    SearchPageSelector,
} from './searchSlice';

const initial = searchPageReducer(undefined, { type: 'init' });
const onPage3: SearchState = { ...initial, page: 3 };

describe('searchSlice', () => {
    it('starts on page 1 with best match, no query and no cuisines', () => {
        expect(initial).toEqual({
            searchQuery: '',
            page: 1,
            selectedCuisines: [],
            sortOption: 'bestmatch',
        });
    });

    it('changing the query or sort goes back to page 1', () => {
        expect(
            searchPageReducer(onPage3, dataSearchQuery({ ...onPage3, searchQuery: 'laksa' })),
        ).toMatchObject({ searchQuery: 'laksa', page: 1 });
        expect(
            searchPageReducer(onPage3, dataSortOption({ ...onPage3, sortOption: 'deliveryPrice' })),
        ).toMatchObject({ sortOption: 'deliveryPrice', page: 1 });
    });

    it('sets cuisines and page', () => {
        const withCuisines = searchPageReducer(
            initial,
            dataSelectedCuisines({ ...initial, selectedCuisines: ['Thai'] }),
        );
        expect(withCuisines.selectedCuisines).toEqual(['Thai']);
        expect(searchPageReducer(withCuisines, dataPage({ ...withCuisines, page: 4 })).page).toBe(
            4,
        );
    });

    it('reset clears the query and page but keeps filters', () => {
        const state: SearchState = {
            searchQuery: 'laksa',
            page: 3,
            selectedCuisines: ['Thai'],
            sortOption: 'deliveryPrice',
        };
        expect(searchPageReducer(state, dataResetSearch())).toEqual({
            ...state,
            searchQuery: '',
            page: 1,
        });
    });

    it('selects the slice from root state', () => {
        expect(SearchPageSelector({ searchPage: onPage3 })).toBe(onPage3);
    });
});
