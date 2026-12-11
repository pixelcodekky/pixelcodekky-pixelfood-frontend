import { lazy, Suspense } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Button } from '@/shared/ui/button';
import { LogIn, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { selectCartItemCount, selectCartRestaurantId } from '@/features/cart';
import { ThemeToggle } from '@/shared/theme';

// Radix dropdown: loaded only for signed-in users, outside the main chunk.
const UsernameMenu = lazy(() =>
    import('@/app/layout/UsernameMenu').then((m) => ({ default: m.UsernameMenu })),
);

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
                <ThemeToggle />
                {cartRestaurantId && cartItemCount > 0 && (
                    <Link to={`/detail/${cartRestaurantId}`} className="relative flex items-center">
                        <ShoppingCart className="text-primary" size={26} />
                        <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {cartItemCount}
                        </span>
                    </Link>
                )}
                {isAuthenticated ? (
                    <Suspense fallback={<span className="inline-block h-9 w-24" aria-hidden />}>
                        <UsernameMenu />
                    </Suspense>
                ) : (
                    <Button
                        variant="ghost"
                        className="font-bold hover:text-primary hover:bg-accent gap-2 items-center"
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
