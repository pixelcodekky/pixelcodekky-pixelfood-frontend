import { CircleUserRound, LogIn, Menu } from 'lucide-react';
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription } from '@/shared/ui/sheet';
import { Separator } from '@/shared/ui/separator';
import { Button } from '@/shared/ui/button';
import { useAuth0 } from '@auth0/auth0-react';
import { MobileNavLinks } from '@/app/layout/MobileNavLinks';
import { ThemeToggle } from '@/shared/theme';

const MobileNav = () => {
    const { isAuthenticated, loginWithRedirect, user } = useAuth0();

    const handleLogin = async () => {
        const returnTo = window.location.pathname;
        await loginWithRedirect({
            appState: { returnTo },
        });
    };

    return (
        <div className="flex items-center gap-2">
            <ThemeToggle />
            <Sheet>
                <SheetTrigger aria-label="Open menu">
                    <Menu className="text-green-500" />
                </SheetTrigger>
                <SheetContent>
                    <SheetTitle>
                        {isAuthenticated ? (
                            <span className="flex items-center font-bold gap-2">
                                <CircleUserRound className="text-green-500" />
                                {user?.given_name}
                            </span>
                        ) : (
                            <span>Welcome to Pixel Food</span>
                        )}
                    </SheetTitle>
                    <Separator />
                    <SheetDescription className="flex flex-col gap-6 my-5">
                        {isAuthenticated ? (
                            <MobileNavLinks />
                        ) : (
                            <Button
                                onClick={handleLogin}
                                className="flex-1 font-bold bg-orange-500"
                            >
                                <LogIn size={15} /> Log In
                            </Button>
                        )}
                    </SheetDescription>
                </SheetContent>
            </Sheet>
        </div>
    );
};

export default MobileNav;
