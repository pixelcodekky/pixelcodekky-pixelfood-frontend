import { Restaurant } from '@/types';
import PopupSearchCard from '@/features/restaurants/components/cards/PopupSearchCard';
import MainSearchCard from '@/features/restaurants/components/cards/MainSearchCard';

type Props = {
    restaurant: Restaurant;
    isPopup?: boolean;
};

const SearchResultCard = ({ restaurant, isPopup = false }: Props) => {
    if (isPopup) return <PopupSearchCard />;

    return <MainSearchCard restaurant={restaurant} />;
};

export default SearchResultCard;
