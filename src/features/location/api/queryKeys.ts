/** Query keys for geocoding lookups; every request input is part of its key. */
export const geocodingKeys = {
    all: ['geocoding'] as const,
    staticMap: (lng: string, lat: string) => [...geocodingKeys.all, 'staticMap', lng, lat] as const,
    forward: (query: string) => [...geocodingKeys.all, 'forward', query] as const,
    reverse: (lng: string, lat: string) => [...geocodingKeys.all, 'reverse', lng, lat] as const,
};
