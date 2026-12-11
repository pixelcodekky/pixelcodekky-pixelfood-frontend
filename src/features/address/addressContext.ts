import { createContext } from 'react';
import type { UserAddress } from './types';

/** Shared state between the map step and the details step of the add/edit address page. */
export interface Coordinate {
    lat: number;
    lng: number;
}

export interface IAddressContext {
    coords: Coordinate;
    setCoords: (newState: Coordinate) => void;
    setNextPage: (value: boolean) => void;
    setFeatureName: (value: string) => void;
    featureName: string;
    selectedUserAddress: UserAddress;
}

export const AddressContext = createContext<IAddressContext | undefined>({
    coords: { lat: 0, lng: 0 },
    setCoords: () => {},
    setNextPage: () => {},
    setFeatureName: () => {},
    featureName: '',
    selectedUserAddress: {
        _id: '',
        user: '',
        buildingName: '',
        floor: '',
        unitNumber: '',
        deliveryInstruction: '',
        postalcode: '',
        lon: 0,
        lat: 0,
        isDefault: false,
        addressName: '',
        fullName: '',
    },
});
