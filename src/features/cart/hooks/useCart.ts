import { useCallback, useMemo } from 'react';
import { env } from '@/shared/config/env';
import { useAppDispatch, useAppSelector } from '@/statemgmt/hooks';
import {
    addItem,
    clearCart,
    decrementItem,
    removeItem,
    selectCartItemCount,
    selectCartItems,
    selectCartRestaurantId,
} from '../cartSlice';
import { getCartTotals } from '../lib/cartTotals';
import type { CartMenuItem } from '../types';

/** The one way components read and change the cart. */
export const useCart = () => {
    const dispatch = useAppDispatch();
    const restaurantId = useAppSelector(selectCartRestaurantId);
    const items = useAppSelector(selectCartItems);
    const itemCount = useAppSelector(selectCartItemCount);

    const quantityOf = useCallback(
        (itemId: string) => items.find((item) => item._id === itemId)?.quantity ?? 0,
        [items],
    );

    const belongsToOtherRestaurant = useCallback(
        (id: string | undefined) =>
            restaurantId !== null && restaurantId !== id && items.length > 0,
        [restaurantId, items.length],
    );

    return useMemo(
        () => ({
            restaurantId,
            items,
            itemCount,
            gstPercent: env.gstPercent,
            quantityOf,
            belongsToOtherRestaurant,
            totals: (deliveryCents: number) => getCartTotals(items, deliveryCents, env.gstPercent),
            add: (forRestaurantId: string, menuItem: CartMenuItem) =>
                dispatch(
                    addItem({
                        restaurantId: forRestaurantId,
                        item: { _id: menuItem._id, name: menuItem.name, price: menuItem.price },
                    }),
                ),
            decrement: (itemId: string) => dispatch(decrementItem(itemId)),
            remove: (itemId: string) => dispatch(removeItem(itemId)),
            clear: () => dispatch(clearCart()),
        }),
        [restaurantId, items, itemCount, quantityOf, belongsToOtherRestaurant, dispatch],
    );
};
