/** Query keys for the signed-in customer's orders. */
export const orderKeys = {
    all: ['orders'] as const,
    mine: () => [...orderKeys.all, 'mine'] as const,
};
