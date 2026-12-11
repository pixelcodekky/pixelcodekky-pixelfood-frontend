/** Query keys for the signed-in user's account. */
export const userKeys = {
    all: ['user'] as const,
    me: () => [...userKeys.all, 'me'] as const,
};
