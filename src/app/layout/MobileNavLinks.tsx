import { Link } from 'react-router-dom';
import { Button } from '@/shared/ui/button';
import { useAuth0 } from '@auth0/auth0-react';
import { LogOut } from 'lucide-react';
import { Separator } from '@/shared/ui/separator';

export const MobileNavLinks = () => {
    const { logout } = useAuth0();
    return (
        <>
            <Link
                to="/order_status"
                className="flex bg-background items-center font-bold hover:text-primary"
            >
                Orders
            </Link>
            <Link
                to="/manage_restaurant"
                className="flex bg-background items-center font-bold hover:text-primary"
            >
                Manage Restaurant
            </Link>
            <Link
                to="/user_profile"
                className="flex bg-background items-center font-bold hover:text-primary"
            >
                User Profile
            </Link>
            <Link
                to="/address_list"
                className="flex bg-background items-center font-bold hover:text-primary"
            >
                Address
            </Link>
            <Separator className="my-3" />
            <Button
                onClick={() => logout()}
                variant="ghost"
                className="flex flex-1 gap-2 font-bold text-destructive hover:bg-destructive hover:text-destructive-foreground"
            >
                <LogOut /> Log Out
            </Button>
        </>
    );
};
