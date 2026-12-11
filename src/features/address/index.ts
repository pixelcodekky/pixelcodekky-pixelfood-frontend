// Public API of the address feature (saved delivery addresses). Other features import only from here.
import { lazy } from 'react';

// Pages are lazy so importing this index never pulls page code (or Mapbox) into the caller's chunk.
export const AddressPage = lazy(() => import('./pages/AddressPage'));
export const AddressListPage = lazy(() => import('./pages/AddressListPage'));
export { useGetUserAddress } from './api/useAddressApi';
export { default as SavedAddressList } from './components/SavedAddressList';
export { addressKeys } from './api/queryKeys';
export type { UserAddress } from './types';
