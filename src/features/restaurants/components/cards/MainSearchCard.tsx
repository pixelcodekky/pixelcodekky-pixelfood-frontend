import type { Restaurant } from '../../types';

import { Link } from 'react-router-dom';
import { Clock, MapPin, Truck } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { ImageWithFallback } from '@/shared/components/ImageWithFallback';
import { formatSGD } from '@/shared/lib/money';

type Props = {
    restaurant: Restaurant;
};

const MainSearchCard = ({ restaurant }: Props) => {
    const RenderCrusines = () => {
        return (
            <>
                <div className="flex flex-start gap-1 flex-wrap text-xs">
                    {restaurant.cuisines.slice(0, 2).map((d) => (
                        <Badge variant="secondary" key={d}>
                            {d}
                        </Badge>
                    ))}
                </div>
            </>
        );
    };

    return (
        <>
            <div className="min-w-48 overflow-hidden border bg-card shadow-sm transition-shadow hover:shadow-md">
                <div className="flex flex-col">
                    <div className="relative flex h-[90px]">
                        <ImageWithFallback
                            src={restaurant.imageUrl}
                            alt={restaurant.restaurantName}
                            className="h-full w-full object-cover"
                        />
                        <div className="absolute bottom-0 left-0 m-1 shadow-sm">
                            <div className="flex items-center gap-1 font-bold rounded-full p-1">
                                <Badge className="gap-1">
                                    <Truck size={14} strokeWidth="2" />
                                    <span className="text-xs">
                                        {formatSGD(restaurant.deliveryPrice)}
                                    </span>
                                </Badge>
                            </div>
                        </div>
                    </div>
                    <div className="p-2 h-[100px]">
                        <div className="mb-2">
                            <Link to={`/detail/${restaurant._id}`}>
                                <h2 className="text-lg font-semibold hover:underline">
                                    {restaurant.restaurantName}
                                </h2>
                            </Link>
                        </div>
                        <div className="flex gap-2 flex-row">
                            <div className="flex items-center gap-1 font-bold text-xs">
                                <Clock size={14} className="text-primary" />
                                {restaurant.estimatedDeliveryTime} mins
                            </div>
                            <div className="flex items-center gap-1 font-bold text-xs">
                                {restaurant.distance !== undefined ? (
                                    <>
                                        <MapPin size={15} className="text-primary" />
                                        <span>{`${restaurant.distance?.toFixed(1)}km`}</span>
                                    </>
                                ) : null}
                            </div>
                        </div>
                        <div className="my-2">{RenderCrusines()}</div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default MainSearchCard;
