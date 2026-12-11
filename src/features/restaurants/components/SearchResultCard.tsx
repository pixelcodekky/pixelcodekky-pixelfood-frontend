import type { Restaurant } from '../types';

import PopupSearchCard from './cards/PopupSearchCard';
import MainSearchCard from './cards/MainSearchCard';

type Props = {
    restaurant: Restaurant;
    isPopup?: boolean;
};

const SearchResultCard = ({ restaurant, isPopup = false }: Props) => {
    if (isPopup) return <PopupSearchCard />;

    return <MainSearchCard restaurant={restaurant} />;
};

export default SearchResultCard;
