import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { CircleUserRound, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/shared/ui/button';
import { useAuth0 } from '@auth0/auth0-react';
import { useGetUser } from '@/features/profile';
import { Separator } from '@/shared/ui/separator';
import { useEffect, useState } from 'react';

export const UsernameMenu = () => {
    const { user, logout, isLoading: isAuth0Loading } = useAuth0();
    const { isLoading, currentUser } = useGetUser();

    const [authLoading, setAuthLoading] = useState(false);

    useEffect(() => {
        setAuthLoading(isAuth0Loading || isLoading ? true : false);
    }, [isAuth0Loading, isLoading]);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className="flex items-center px-2 font-bold hover:text-primary gap-2"
                disabled={authLoading}
            >
                {authLoading ? (
                    <span className="bounce">Loading...</span>
                ) : (
                    <>
                        <div className="flex flex-row gap-1 hover:bg-accent p-2 rounded-md">
                            <CircleUserRound />
                            <span className="font-medium">
                                {currentUser?.name || currentUser?.email || user?.name}
                            </span>
                        </div>
                    </>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <div className="py-5">
                    <DropdownMenuItem>
                        <Link to="/order_status" className="font-bold hover:text-primary">
                            Orders
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <Link to="/manage_restaurant" className="font-bold hover:text-primary">
                            Manage Restaurant
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <Link to="/user_profile" className="font-bold hover:text-primary">
                            User Profile
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <Link to="/address_list" className="font-bold hover:text-primary">
                            Address
                        </Link>
                    </DropdownMenuItem>
                    <Separator className="my-2" />
                    <DropdownMenuItem>
                        <Button
                            onClick={() => logout()}
                            variant="ghost"
                            className="flex flex-1 gap-2 font-bold text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        >
                            <LogOut size={15} /> Log Out
                        </Button>
                    </DropdownMenuItem>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
