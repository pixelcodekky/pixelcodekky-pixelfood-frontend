import { Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/lib/utils';

type Props = {
    /** Item name, used in the buttons' accessible names ("Add one Laksa"). */
    itemName: string;
    addquantity: () => void;
    minusquantity: () => void;
    qty: number;
    className?: string;
};

/** Add / remove stepper for a menu item. Shows only "+" until the item is in the cart. */
export const QuantityButton = ({
    itemName,
    addquantity,
    minusquantity,
    qty = 0,
    className,
}: Props) => (
    <div
        className={cn(
            'inline-flex items-center gap-1 rounded-full',
            qty > 0 && 'border bg-card p-0.5 shadow-sm',
            className,
        )}
    >
        {qty > 0 && (
            <>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="rounded-full hover:bg-destructive/10 hover:text-destructive"
                    aria-label={`Remove one ${itemName}`}
                    onClick={minusquantity}
                >
                    {qty === 1 ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
                </Button>
                <span className="min-w-6 text-center font-semibold tabular-nums" aria-live="polite">
                    {qty}
                </span>
            </>
        )}
        <Button
            type="button"
            size="icon"
            className="rounded-full shadow-sm"
            aria-label={`Add one ${itemName}`}
            onClick={addquantity}
        >
            <Plus className="size-4" />
        </Button>
    </div>
);
