import type { MenuItem as MenuItemType } from '../types';
import MenuItem from './MenuItem';

type Props = {
    menuItems: MenuItemType[];
    quantityOf: (itemId: string) => number;
    onAdd: (item: MenuItemType) => void;
    onDecrement: (item: MenuItemType) => void;
};

const RestaurantMenu = ({ menuItems, quantityOf, onAdd, onDecrement }: Props) => (
    <div className="flex flex-col gap-4">
        <span className="text-2xl font-bold tracking-tight">Menu</span>
        <ul className="grid md:grid-cols-2 gap-4">
            {menuItems.map((item) => (
                <li key={item._id}>
                    <MenuItem
                        menuItem={item}
                        addquantity={() => onAdd(item)}
                        minusquantity={() => onDecrement(item)}
                        currentQty={quantityOf(item._id)}
                    />
                </li>
            ))}
        </ul>
    </div>
);

export default RestaurantMenu;
