import { useGetUserAddress } from '../api/useAddressApi';
import type { SearchResultType } from '@/features/location';
import type { UserAddress } from '../types';

import { useAuth0 } from '@auth0/auth0-react';
import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

type Props = {
    className?: string;
    handler: (searchResult: SearchResultType) => void;
    asAbsoluteClass?: boolean;
};

const SavedAddressList = ({ className, handler, asAbsoluteClass = true }: Props) => {
    const { isAuthenticated } = useAuth0();
    const { getAddress, isLoading: getLoading } = useGetUserAddress();

    const handleSavedAddress = (data: UserAddress) => {
        const result = {
            value: data.fullName,
            key: data._id,
            full_value: data.fullName,
            lat: data.lat,
            lng: data.lon,
        };
        handler(result);
    };

    if (!isAuthenticated) return false;

    return (
        <>
            <div
                className={`flex flex-col ${asAbsoluteClass ? 'z-9 absolute' : ''} w-full rounded-lg border bg-popover text-popover-foreground shadow-md ${className ? className : ''} `}
            >
                <ul className="flex flex-col rounded-lg overflow-y-auto transition ease-in-out delay-150">
                    <li
                        key="header"
                        className={`flex flex-col p-1 gap-2 min-h-7 border-l-border text-sm bg-muted`}
                    >
                        Saved Address
                    </li>
                    {getLoading ? (
                        <li key="loading">
                            <div className="w-full flex flex-col">
                                <div className="flex flex-row p-4 gap-2 z-10 min-h-10 w-full rounded-lg border bg-popover text-popover-foreground shadow-md">
                                    <span className="animate-bounce"> Loading...</span>
                                </div>
                            </div>
                        </li>
                    ) : (getAddress?.length ?? 0) > 0 ? (
                        getAddress?.map((data) => (
                            <li key={data._id}>
                                <button
                                    type="button"
                                    className="flex min-h-10 w-full flex-row gap-2 p-2 text-left transition-colors hover:bg-primary-soft focus-visible:bg-primary-soft focus-visible:outline-none"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleSavedAddress(data);
                                    }}
                                >
                                    <MapPin className="shrink-0 text-primary" aria-hidden />
                                    <div className="flex flex-col">
                                        <span>{data.addressName}</span>
                                        <span>{data.fullName}</span>
                                    </div>
                                </button>
                            </li>
                        ))
                    ) : (
                        <li key="no-address">
                            <div className="w-full flex flex-col relative p-2">
                                <span>
                                    No Address Found. Go to{' '}
                                    <Link to={`/address_list`} className="text-primary">
                                        Address Page
                                    </Link>{' '}
                                    to add new.
                                </span>
                            </div>
                        </li>
                    )}
                </ul>
            </div>
        </>
    );
};

export default SavedAddressList;
