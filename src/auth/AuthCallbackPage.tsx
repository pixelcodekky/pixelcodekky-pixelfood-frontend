import { useCreateMyUser } from '@/features/profile';
import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export const AuthCallbackPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const returnTo = decodeURIComponent(queryParams.get('returnTo') || '/');
    const { user } = useAuth0();
    const { createUser } = useCreateMyUser();

    const hasCreatedUser = useRef(false);
    useEffect(() => {
        if (user?.sub && user?.email && !hasCreatedUser.current) {
            // Fire-and-forget: navigation shouldn't wait on user provisioning.
            createUser({ auth0Id: user.sub, email: user.email }).catch((error: unknown) => {
                console.error('Failed to create user record', error);
            });
            hasCreatedUser.current = true;
        }
        navigate(returnTo || '/');
    }, [createUser, navigate, user, returnTo]);

    return <>Loading...</>;
};
