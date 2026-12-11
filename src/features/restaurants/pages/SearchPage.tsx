import { useSearchRestaurants } from '@/features/restaurants';
import CuisineFilter from '@/features/restaurants/components/CuisineFilter';
import { SearchBar, SearchForm } from '@/features/restaurants/components/SearchBar';
import { Button } from '@/components/ui/button';
import { ListFilter, Loader, Map } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { SearchState } from '@/types';
import {
    SearchPageSelector,
    dataPage,
    dataResetSearch,
    dataSearchQuery,
    dataSelectedCuisines,
} from '@/features/restaurants/searchSlice';
import { useAppSelector } from '@/statemgmt/hooks';
import { AnimatedPage, LoadingAnimation } from '@/animotion/AnimatedPage';
import RestaurantList from '@/features/restaurants/components/RestaurantList';
import SortOptionRadio from '@/features/restaurants/components/SortOptionRadio';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import SearchFooter from '@/features/restaurants/components/SearchFooter';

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
                        className="flex flex-wrap justify-center gap-2"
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
                                    className="flex flex-row justify-center rounded-full bg-green-600 hover:bg-green-700 p-5"
                                >
                                    Show Map
                                    <Map strokeWidth={2.5} className="ml-1 hidden md:block" />
                                </Button>
                                <div className="md:hidden">
                                    <Button
                                        onClick={() => setIsFilterOpen((prev) => !prev)}
                                        className="flex flex-row justify-center text-green-500 bg-white-200 rounded-full hover:bg-green-200 p-5"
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
                                <CollapsibleContent className="space-y-2 border-1 p-2 rounded-md shadow-md">
                                    <AnimatedPage>{renderFilter()}</AnimatedPage>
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
