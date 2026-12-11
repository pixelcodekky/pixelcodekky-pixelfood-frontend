import type { MenuItem as MenuItemType } from '../types';
import menuItem_bg from '@/assets/menuItem_bg.jpg';
import { QuantityButton } from '@/shared/components/QuantityButton';
import { formatSGD } from '@/shared/lib/money';

type Props = {
    menuItem: MenuItemType;
    addquantity: () => void;
    minusquantity: () => void;
    currentQty: number;
};

const MenuItem = ({ menuItem, addquantity, minusquantity, currentQty }: Props) => (
    <div className="mb-4 flex gap-4 rounded-lg border bg-card p-4 shadow-sm transition-colors hover:bg-primary-soft/50">
        <div className="flex min-w-0 flex-1 flex-col">
            <h2 className="text-lg font-semibold">{menuItem.name}</h2>
            <span className="mt-1 font-semibold text-muted-foreground">
                {formatSGD(menuItem.price)}
            </span>
            <QuantityButton
                className="mt-auto self-start pt-3"
                itemName={menuItem.name}
                addquantity={addquantity}
                minusquantity={minusquantity}
                qty={currentQty}
            />
        </div>
        <img
            src={menuItem_bg}
            alt=""
            className="size-28 shrink-0 rounded-md object-cover sm:size-32"
        />
    </div>
);

export default MenuItem;
