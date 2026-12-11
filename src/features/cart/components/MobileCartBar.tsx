import { ShoppingBasket } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/dialog';
import { useCart } from '../hooks/useCart';
import { formatSGD } from '@/shared/lib/money';
import { Presence } from '@/shared/animation/Presence';
import CartPanel, { type CartPanelProps } from './CartPanel';

type Props = Omit<CartPanelProps, 'className'>;

/** Fixed bottom "View Order" bar on small screens; opens the cart panel in a dialog. */
const MobileCartBar = (props: Props) => {
    const cart = useCart();
    const { grandTotalCents } = cart.totals(props.restaurant.deliveryPrice);

    return (
        // Nothing to review until something is in the cart; slides up / down as it fills / empties.
        <Presence
            show={cart.itemCount > 0}
            y="100%"
            className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-2 shadow-md backdrop-blur lg:hidden"
        >
            <Dialog>
                <DialogTrigger asChild>
                    <Button className="h-auto w-full justify-between py-2 shadow-md">
                        <div className="relative">
                            <span className="absolute -right-2 -top-1 flex size-5 items-center justify-center rounded-full bg-background text-xs font-bold text-primary">
                                {cart.itemCount}
                            </span>
                            <ShoppingBasket className="size-8" aria-hidden />
                        </div>
                        <span className="text-xl">View Order</span>
                        <div className="flex flex-col">
                            <span className="font-bold text-xl">{formatSGD(grandTotalCents)}</span>
                            <small className="text-xs">Delivery & GST inclusive</small>
                        </div>
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[625px] md:min-w-[700px]">
                    <CartPanel {...props} className="mt-5" />
                </DialogContent>
            </Dialog>
        </Presence>
    );
};

export default MobileCartBar;
