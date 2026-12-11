import type { Restaurant } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import {
    CircleChevronDown,
    CircleChevronUp,
    Clock,
    Dot,
    MapPin,
    MapPinned,
    Truck,
} from 'lucide-react';
import { useGetcodingStaticMap } from '@/features/location';
import { useState } from 'react';
import { m } from 'framer-motion';
import { Collapsible, CollapsibleContent } from '@/shared/ui/collapsible';
import { AccordionAnimation } from '@/shared/animation/AnimatedPage';
import { Skeleton } from '@/shared/ui/skeleton';
import { formatSGD } from '@/shared/lib/money';

type Props = {
    restaurant: Restaurant;
};

const RestaurantInfo = ({ restaurant }: Props) => {
    const [isMoreInfoOpen, setIsMoreInfoOpen] = useState<boolean>(false);
    const toggleMoreInfo = () => setIsMoreInfoOpen((prev) => !prev);

    const address = restaurant.address;
    const latitude = address ? address.lat.toFixed(4) : '';
    const longitude = address ? address.lon.toFixed(4) : '';
    const showinMap = address ? `https://www.google.com/maps?q=${address.lat},${address.lon}` : '';
    const { data: staticMap, isLoading } = useGetcodingStaticMap(longitude, latitude);

    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="text-2xl font-bold tracking-tight md:text-3xl">
                    <h1 className="flex flex-row items-center gap-2">
                        {restaurant.restaurantName}
                        {address && (
                            <button
                                type="button"
                                onClick={toggleMoreInfo}
                                aria-expanded={isMoreInfoOpen}
                                aria-label={isMoreInfoOpen ? 'Hide address' : 'Show address'}
                                className="rounded-full text-primary transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {isMoreInfoOpen ? <CircleChevronUp /> : <CircleChevronDown />}
                            </button>
                        )}
                    </h1>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col">
                <Collapsible open={isMoreInfoOpen} onOpenChange={setIsMoreInfoOpen}>
                    <div className={`flex ${isMoreInfoOpen ? 'pb-5' : ''}`}>
                        <CollapsibleContent className="space-y-2 rounded-md border p-2">
                            <AccordionAnimation>
                                <div className="flex flex-col py-1 gap-2">
                                    <div className="flex flex-col">
                                        <span className="text-xs text-muted-foreground">
                                            Address
                                        </span>
                                        <span className="md:text-xl">
                                            {address ? address.display_name : ''}
                                        </span>
                                    </div>
                                    <div className="flex flex-row gap-1 items-center py-2">
                                        <MapPinned size={15} />
                                        <a
                                            href={`${showinMap}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="hover:underline hover:text-primary font-bold"
                                        >
                                            <span>Show in Map</span>
                                        </a>
                                    </div>
                                    <div className="flex flex-col w-full items-center">
                                        {isLoading && (
                                            <Skeleton className="h-[200px] w-full max-w-[600px]" />
                                        )}
                                        {staticMap && (
                                            <m.img
                                                src={staticMap}
                                                className="rounded-md shadow-md"
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ duration: 0.4, ease: 'easeOut' }}
                                            />
                                        )}
                                    </div>
                                </div>
                            </AccordionAnimation>
                        </CollapsibleContent>
                    </div>
                </Collapsible>
                <div className="flex flex-col gap-1">
                    <div className="flex flex-row flex-wrap gap-2 text-sm text-muted-foreground">
                        <div className="flex flex-row items-center gap-1">
                            <MapPin size={14} className="text-primary" />
                            {restaurant.distance !== undefined
                                ? `${restaurant?.distance?.toFixed(1)}km away | `
                                : null}
                        </div>
                        <div className="flex flex-row items-center gap-2">
                            <Truck size={14} strokeWidth="2" className="text-primary" />
                            {`${formatSGD(restaurant.deliveryPrice)} |`}
                        </div>
                        <div className="flex flex-row items-center gap-2">
                            <Clock size={14} className="text-primary" />
                            {` ${restaurant.estimatedDeliveryTime} min(s)`}
                        </div>
                    </div>
                </div>
                <div className="flex flex-row">
                    {restaurant.cuisines.map((d, idx) => (
                        <div className="flex text-xs font-bold text-muted-foreground" key={d}>
                            <span>{d}</span>
                            {idx < restaurant.cuisines.length - 1 && <Dot size={18} />}
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};

export default RestaurantInfo;
