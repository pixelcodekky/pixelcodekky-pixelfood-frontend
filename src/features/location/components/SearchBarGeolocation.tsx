import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Search, SearchIcon, X } from 'lucide-react';
import type { Feature } from '../types';

type Props = {
    searchQuery?: string;
    onSubmit?: () => void;
    placeHolder: string;
    onReset?: () => void;
    className?: string;
    onChange?: (value: string) => void;
    features?: Feature[];
    setGeocodingCollectionState: () => void;
    clearInput: boolean;
    InputValue: string;
    SetInputValue: (value: string) => void;
    selectedAddress: string;
    showSavedAddress?: (value: boolean) => void;
};

const SearchBarGeolocation = ({
    placeHolder,
    onSubmit,
    setGeocodingCollectionState,
    InputValue,
    SetInputValue,
    showSavedAddress,
    clearInput = false,
}: Props) => {
    const handleOnClick = () => {
        if (onSubmit) {
            onSubmit();
        }
    };

    const handleOnFocus = (e: React.FocusEvent<HTMLInputElement, Element>) => {
        if (showSavedAddress) showSavedAddress(e.currentTarget.value === '' ? true : false);
    };

    return (
        <>
            <div>
                <div className="flex items-center m-2 gap-3 justify-between flex-row border-2 rounded-full p-1">
                    <Search
                        strokeWidth={2.5}
                        size={30}
                        className="ml-1 text-green-500 hidden md:block"
                    />
                    <Input
                        type="text"
                        className="border-none shadow-none lg:text-xl md:text-md sm:text-sm focus-visible:ring-0"
                        placeholder={placeHolder}
                        value={InputValue}
                        onChange={(e) => {
                            e.stopPropagation();
                            SetInputValue(e.target.value);
                        }}
                        onFocus={(e) => handleOnFocus(e)}
                    />
                    {!clearInput ? (
                        <X
                            strokeWidth={3}
                            size={18}
                            className="rounded-full b-[10px] border bg-white-400 text-black w-[30px] hover:pointer hover:text-black hover:bg-gray-200"
                            onClick={() => {
                                setGeocodingCollectionState(); // clear all suggestion and input value
                            }}
                        />
                    ) : null}

                    <Button
                        type="button"
                        className="rounded-full bg-green-500 hover:bg-green-600"
                        onClick={handleOnClick}
                    >
                        <span className="hidden md:block">Search</span>
                        <SearchIcon className="md:hidden" size={18} />
                    </Button>
                </div>
            </div>
        </>
    );
};

export default SearchBarGeolocation;
