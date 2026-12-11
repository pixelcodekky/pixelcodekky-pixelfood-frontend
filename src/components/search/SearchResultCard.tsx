import { Restaurant } from '@/types';
import PopupSearchCard from '@/components/search/cards/PopupSearchCard';
import MainSearchCard from '@/components/search/cards/MainSearchCard';

type Props = {
    restaurant: Restaurant;
    isPopup?: boolean;
};

const SearchResultCard = ({ restaurant, isPopup = false }: Props) => {
    if (isPopup) return <PopupSearchCard />;

    return <MainSearchCard restaurant={restaurant} />;
};

export default SearchResultCard;
