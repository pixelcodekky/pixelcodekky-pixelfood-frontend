import type { SearchResultType } from '../types';

import { MapPin } from 'lucide-react';

type Props = {
    className?: string;
    results: SearchResultType[];
    handler: (searchResult: SearchResultType) => void;
};

const SearchResultList = ({ className, results, handler }: Props) => {
    return (
        <>
            {results.length > 0 ? (
                <div
                    className={`flex flex-col z-10 absolute w-full rounded-lg border bg-popover text-popover-foreground shadow-md ${className ? className : ''} `}
                >
                    <ul className="flex flex-col rounded-lg overflow-y-auto transition ease-in-out delay-150">
                        {results.map((data) => (
                            <li key={data.key}>
                                <button
                                    type="button"
                                    className="flex min-h-10 w-full flex-row gap-2 p-4 text-left transition-colors hover:bg-primary-soft focus-visible:bg-primary-soft focus-visible:outline-none"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handler(data);
                                    }}
                                >
                                    <MapPin className="shrink-0 text-primary" aria-hidden />
                                    {data.full_value}
                                </button>
                            </li>
                        ))}
                        <li
                            key={`powerbyMapbox`}
                            className={`flex flex-col p-1 gap-2 min-h-7 border-l-border text-sm text-right bg-muted`}
                        >
                            Powered by Mapbox
                        </li>
                    </ul>
                </div>
            ) : null}
        </>
    );
};

export default SearchResultList;
