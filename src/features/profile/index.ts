// Public API of the profile feature (the signed-in user's account).
import { lazy } from 'react';

// Pages are lazy so importing this index never pulls page code (or Mapbox) into the caller's chunk.
export const UserProfilePage = lazy(() =>
    import('./pages/UserProfilePage').then((m) => ({ default: m.UserProfilePage })),
);
export { default as UserContactFields } from './components/UserContactFields';
export { useCreateMyUser, useGetUser, useUpdateMyUser } from './api/useUserApi';
export { userKeys } from './api/queryKeys';
export { UserFormSchema, type UserFormData } from './schemas';
export type { User } from './types';
