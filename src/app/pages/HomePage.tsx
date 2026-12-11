import landingImage from '@/assets/landing.webp';
import appDownloadImage from '@/assets/appDownload.png';
import { useNavigate } from 'react-router-dom';
import { AspectRatio } from '@/shared/ui/aspect-ratio';
import mainimg1 from '@/assets/main_1.png';
import mainimg2 from '@/assets/main_2.png';
import { LucideTruck, MapPinned, Search, SquareMousePointer } from 'lucide-react';
import { Separator } from '@/shared/ui/separator';
import { useState } from 'react';
import {
    SearchBarGeolocation,
    SearchResultList,
    setProfile,
    useGeocodingSearch,
} from '@/features/location';
import { SavedAddressList } from '@/features/address';
import { useDispatch } from 'react-redux';

const STEPS = [
    { title: 'Select location', Icon: MapPinned },
    { title: 'Choose restaurant & order', Icon: SquareMousePointer },
    { title: 'Delivered!', Icon: LucideTruck },
] as const;

export const HomePage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [showSavedAddress, setShowSavedAddress] = useState(false);

    const {
        inputValue,
        isSelected,
        hideSuggestion,
        searchResults,
        selectedResult,
        isDebounceLoading,
        clearSearch,
        onSelect,
        onChange,
    } = useGeocodingSearch();

    const handleSearchSubmit = () => {
        if (isSelected) {
            dispatch(setProfile(selectedResult));
            navigate({ pathname: `/search/${selectedResult.lng}/${selectedResult.lat}` });
        }
    };

    return (
        <>
            <div className="relative flex flex-col px-4 md:px-20">
                <div className="-mt-20 flex flex-col gap-4 rounded-lg border bg-card px-4 py-6 text-center shadow-md md:px-12">
                    <h1 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">
                        Restaurant food, delivered.
                    </h1>
                    <SearchBarGeolocation
                        placeHolder="Street name or postcode"
                        SetInputValue={onChange}
                        setGeocodingCollectionState={clearSearch}
                        clearInput={hideSuggestion}
                        InputValue={inputValue}
                        selectedAddress=""
                        onSubmit={handleSearchSubmit}
                        showSavedAddress={setShowSavedAddress}
                    />

                    {isDebounceLoading ? (
                        <div className="w-full flex flex-col relative">
                            <div className="flex flex-row p-4 gap-2 z-10 min-h-10 absolute w-full rounded-lg border bg-popover text-popover-foreground shadow-md">
                                <Search className="animate-bounce" />
                                <span className="animate-bounce"> Loading...</span>
                            </div>
                        </div>
                    ) : null}

                    {searchResults.length > 0 ? (
                        <div className="w-full flex flex-col relative">
                            <SearchResultList
                                results={searchResults}
                                handler={onSelect}
                                className={hideSuggestion ? 'invisible' : 'visible'}
                            />
                        </div>
                    ) : null}
                    {showSavedAddress ? (
                        <div className="w-full flex flex-col relative animate-fadeIn">
                            <SavedAddressList className="block" handler={onSelect} />
                        </div>
                    ) : null}
                </div>
            </div>

            {/* How it works */}
            <div className="flex flex-col gap-10 py-10">
                <ol className="grid gap-6 md:grid-cols-3">
                    {STEPS.map(({ title, Icon }) => (
                        <li key={title} className="flex flex-col items-center gap-3 text-center">
                            <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
                                <Icon className="size-8" strokeWidth={1.5} aria-hidden />
                            </span>
                            <span className="text-xl font-semibold">{title}</span>
                        </li>
                    ))}
                </ol>

                <div className="grid items-center gap-6 md:grid-cols-2">
                    <div className="flex flex-col gap-2">
                        <h2 className="text-xl font-semibold md:text-2xl">
                            Everything you order, delivered
                        </h2>
                        <p className="text-muted-foreground">
                            Get a nice meal at your doorstep with foodie. Order now and enjoy the
                            convenience of having your favorite Foodie connects restaurants with
                            customers in real time. Forget the grocery store rush and say goodbye to
                            takeout limitations. Here, everything you order gets delivered straight
                            to your door. Craving a specific ingredient for a homemade masterpiece?
                            Need a last-minute dinner party spread? No problem. We deliver it all,
                            ensuring convenience and satisfaction with every order.
                        </p>
                    </div>
                    <div>
                        <img src={mainimg1} alt="" className="rounded-lg object-cover shadow-sm" />
                    </div>
                </div>

                <Separator />

                <div className="grid items-center gap-6 md:grid-cols-2">
                    <div>
                        <img src={mainimg2} alt="" className="rounded-lg object-cover shadow-sm" />
                    </div>
                    <div className="flex flex-col gap-2">
                        <h2 className="text-xl font-semibold md:text-2xl">
                            Deliver with less, eat more
                        </h2>
                        <h3 className="font-semibold">Feeling overwhelmed? Short on time?</h3>
                        <p className="text-muted-foreground">
                            Ditch the stress of cooking tonight and let us deliver more! We've got a
                            wider selection than ever before, so indulge in the flavors you crave
                            and focus on what truly matters. Whether it's catching up with loved
                            ones, tackling that project, or simply relaxing, we'll take care of
                            dinner you deserve a break, and a delicious one at that. Explore our
                            extensive menu and "Deliver with Less, Eat More" tonight!
                        </p>
                    </div>
                </div>
            </div>

            {/* Download App */}
            <div className="grid gap-6 py-10 md:grid-cols-2">
                <div>
                    <AspectRatio ratio={16 / 10}>
                        <img
                            src={landingImage}
                            alt=""
                            className="h-full w-full rounded-lg object-cover"
                        />
                    </AspectRatio>
                </div>
                <div className="flex flex-col items-center justify-center gap-4 text-center">
                    <h2 className="text-xl font-semibold md:text-2xl">Order takeaway</h2>
                    <p className="text-muted-foreground">PixelFood app coming soon.</p>
                    <img src={appDownloadImage} alt="App store download badges" />
                </div>
            </div>
        </>
    );
};
