import { ShoppingBasket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { useCart } from '../hooks/useCart';
import { formatSGD } from '@/shared/lib/money';
import CartPanel, { type CartPanelProps } from './CartPanel';

type Props = Omit<CartPanelProps, 'className'>;

/** Fixed bottom "View Order" bar on small screens; opens the cart panel in a dialog. */
const MobileCartBar = (props: Props) => {
    const cart = useCart();
    const { grandTotalCents } = cart.totals(props.restaurant.deliveryPrice);

    return (
        <div className="lg:hidden fixed inset-x-0 bottom-0 w-full h-auto bg-white p-2">
            <Dialog>
                <DialogTrigger asChild>
                    <Button className="w-full h-15 bg-green-700 hover:bg-green-600 justify-between shadow-md">
                        <div className="relative">
                            <span className="absolute w-5 h-5 bottom-6 left-8 bg-white text-green-400 border-black rounded-full font-sm">
                                {cart.itemCount}
                            </span>
                            <ShoppingBasket size={40} />
                        </div>
                        <span className="text-xl">View Order</span>
                        <div className="flex flex-col">
                            <span className="font-bold text-xl">{formatSGD(grandTotalCents)}</span>
                            <small className="text-xs">Delivery & GST inclusive</small>
                        </div>
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[625px] md:min-w-[700px] bg-gray-50">
                    <CartPanel {...props} className="mt-5" />
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default MobileCartBar;
