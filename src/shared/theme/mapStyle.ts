import { useTheme } from 'next-themes';

export const MAP_STYLES = {
    streets: 'mapbox://styles/mapbox/streets-v12',
    satellite: 'mapbox://styles/mapbox/satellite-streets-v12',
    dark: 'mapbox://styles/mapbox/dark-v11',
} as const;

/**
 * The Mapbox style to render: the user's choice (streets / satellite), except that
 * streets becomes the dark style while the app is in dark mode.
 */
export const useThemedMapStyle = (style: string | undefined): string => {
    const { resolvedTheme } = useTheme();
    const chosen = style || MAP_STYLES.streets;
    return resolvedTheme === 'dark' && chosen === MAP_STYLES.streets ? MAP_STYLES.dark : chosen;
};
