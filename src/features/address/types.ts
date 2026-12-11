export type UserAddress = {
    _id: string;
    user: string;
    buildingName: string;
    floor: string;
    unitNumber: string;
    deliveryInstruction: string;
    postalcode?: string;
    lon: number;
    lat: number;
    isDefault: boolean;
    addressName: string;
    fullName: string;
};
