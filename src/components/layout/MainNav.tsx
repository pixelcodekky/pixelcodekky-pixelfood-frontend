import { useAuth0 } from '@auth0/auth0-react';
import { Button } from '@/components/ui/button';
import { UsernameMenu } from '@/components/layout/UsernameMenu';
import { LogIn, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '@/statemgmt/hooks';
import { selectCartItemCount, selectCartRestaurantId } from '@/features/cart';

const MainNav = () => {
    const { loginWithRedirect, isAuthenticated } = useAuth0();
    const cartRestaurantId = useAppSelector(selectCartRestaurantId);
    const cartItemCount = useAppSelector(selectCartItemCount);

    const handleLogin = async () => {
        const returnTo = window.location.pathname;
        await loginWithRedirect({
            appState: { returnTo },
        });
    };

    return (
        <>
            <span className="flex space-x-2 items-center">
                {cartRestaurantId && cartItemCount > 0 && (
                    <Link to={`/detail/${cartRestaurantId}`} className="relative flex items-center">
                        <ShoppingCart className="text-green-500" size={26} />
                        <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {cartItemCount}
                        </span>
                    </Link>
                )}
                {isAuthenticated ? (
                    <>
                        <UsernameMenu />
                    </>
                ) : (
                    <Button
                        variant="ghost"
                        className="font-bold hover:text-green-500 hover:bg-white gap-2 items-center"
                        onClick={handleLogin}
                    >
                        <LogIn size={15} /> Log In
                    </Button>
                )}
            </span>
        </>
    );
};

export default MainNav;
