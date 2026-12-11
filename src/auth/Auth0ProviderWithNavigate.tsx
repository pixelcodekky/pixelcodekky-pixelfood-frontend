import { AppState, Auth0Provider } from '@auth0/auth0-react';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { env } from '@/shared/config/env';

type Props = {
    children: React.ReactNode;
};

const Auth0ProviderWithNavigate = ({ children }: Props) => {
    const navigate = useNavigate();
    // Validated at startup in shared/config/env.ts
    const { domain, clientId, callbackUrl: redirectUri, audience } = env.auth0;

    const onRedirectCallback = (appState?: AppState) => {
        navigate(`/auth_callback?returnTo=${encodeURIComponent(appState?.returnTo || '/')}`);
    };

    return (
        <Auth0Provider
            domain={domain}
            clientId={clientId}
            authorizationParams={{
                redirect_uri: redirectUri,
                audience: audience,
                scope: 'openid profile email',
            }}
            cacheLocation="localstorage"
            onRedirectCallback={onRedirectCallback}
        >
            {children}
        </Auth0Provider>
    );
};

export default Auth0ProviderWithNavigate;
