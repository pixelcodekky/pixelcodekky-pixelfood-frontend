import { useSearchRestaurants } from '@/features/restaurants';
import CuisineFilter from '../components/CuisineFilter';
import { SearchBar, SearchForm } from '../components/SearchBar';
import { Button } from '@/shared/ui/button';
import { ListFilter, Loader, Map } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import type { SearchState } from '../types';
import {
    SearchPageSelector,
    dataPage,
    dataResetSearch,
    dataSearchQuery,
    dataSelectedCuisines,
} from '../searchSlice';
import { useAppSelector } from '@/app/hooks';
import { AnimatedPage, LoadingAnimation } from '@/shared/animation/AnimatedPage';
import RestaurantList from '../components/RestaurantList';
import SortOptionRadio from '../components/SortOptionRadio';
import { Collapsible, CollapsibleContent } from '@/shared/ui/collapsible';
import SearchFooter from '../components/SearchFooter';

export const SearchPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { lng, lat } = useParams();
    const searchStateSelector: SearchState = useAppSelector(SearchPageSelector);
    const [searchState, setSearchState] = useState<SearchState>(searchStateSelector);
    const [isExpanded, setIsExpanded] = useState<boolean>(false);
    const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
    const { results, isLoading } = useSearchRestaurants(searchState);

    useEffect(() => {
        setSearchState((prev) => ({
            ...prev,
            selectedCuisines: searchStateSelector.selectedCuisines,
        }));
    }, [searchStateSelector.selectedCuisines]);

    const setSortOption = (sortOption: string) => {
        setSearchState((prev) => ({ ...prev, sortOption }));
    };

    const setSelectedCuisines = (selectedCuisines: string[]) => {
        dispatch(dataSelectedCuisines({ ...searchState, selectedCuisines }));
        setSearchState((prev) => ({ ...prev, selectedCuisines }));
    };

    const setPage = (page: number) => {
        dispatch(dataPage({ ...searchState, page }));
        setSearchState((prev) => ({ ...prev, page }));
    };

    const setSearchQuery = (searchFormData: SearchForm) => {
        dispatch(dataSearchQuery({ ...searchState, searchQuery: searchFormData.searchQuery }));
        setSearchState((prev) => ({ ...prev, searchQuery: searchFormData.searchQuery }));
    };

    const resetSearch = () => {
        dispatch(dataResetSearch());
        setSearchState((prev) => ({ ...prev, searchQuery: '' }));
    };

    const handleShowMap = () => {
        navigate(`/search/${lng}/${lat}/map`);
    };

    const showRestaurantCount = () => {
        if (searchState.selectedCuisines.length === 0 && searchState.searchQuery === '') {
            return 'All';
        }
        return `(${results?.pagination.total ?? 0})`;
    };

    const renderFilter = () => (
        <>
            <div className="flex flex-col gap-3">
                <div id="sortby" className="mb-5">
                    <SortOptionRadio sortOption={searchState.sortOption} onChange={setSortOption} />
                </div>
                <div id="cuisines-list">
                    <CuisineFilter
                        selectedCuisines={searchState.selectedCuisines}
                        onChange={setSelectedCuisines}
                        isExpanded={isExpanded}
                        onExpandedClick={() => setIsExpanded((prev) => !prev)}
                        className="flex flex-wrap gap-2"
                    />
                </div>
            </div>
        </>
    );

    return (
        <AnimatedPage>
            <div className="container mx-auto min-h-[500px] py-3 overscroll-none">
                <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-5">
                    <div id="side-bar" className="overflow-hidden">
                        <div className="flex flex-col m-3 gap-3 mb-5">
                            <div className="flex flex-row justify-between md:justify-center gap-2">
                                <Button
                                    onClick={handleShowMap}
                                    className="flex flex-row justify-center rounded-full p-5"
                                >
                                    Show Map
                                    <Map strokeWidth={2.5} className="ml-1 hidden md:block" />
                                </Button>
                                <div className="md:hidden">
                                    <Button
                                        onClick={() => setIsFilterOpen((prev) => !prev)}
                                        variant="outline"
                                        className="flex flex-row justify-center rounded-full p-5 text-primary"
                                    >
                                        Filters
                                        <ListFilter strokeWidth={2} />
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="hidden md:block">{renderFilter()}</div>
                        <div className="md:hidden">
                            <Collapsible open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                                <CollapsibleContent>
                                    <div className="space-y-2 rounded-md border p-2">
                                        {renderFilter()}
                                    </div>
                                </CollapsibleContent>
                            </Collapsible>
                        </div>
                    </div>

                    <div id="main-content" className="flex flex-col">
                        <SearchBar
                            searchQuery={searchState.searchQuery}
                            onSubmit={setSearchQuery}
                            placeHolder="Search cuisines or restaurants"
                            onReset={resetSearch}
                        />

                        {isLoading ? (
                            <div className="flex flex-row justify-center items-center min-h-[400px] gap-3">
                                <span>Loading</span>
                                <LoadingAnimation>
                                    <Loader size={20} />
                                </LoadingAnimation>
                            </div>
                        ) : results !== undefined && results.data.length > 0 ? (
                            <>
                                <h1 className="text-2xl tracking-tight mb-2">
                                    {showRestaurantCount()} Restaurants
                                </h1>
                                <RestaurantList data={results} setPage={setPage} />
                            </>
                        ) : (
                            <div className="flex flex-row justify-center py-20">
                                <h1 className="text-2xl tracking-tight">No Restaurant found.</h1>
                            </div>
                        )}

                        <SearchFooter />
                    </div>
                </div>
            </div>
        </AnimatedPage>
    );
};
