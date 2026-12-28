
/**
 * Zentrale Verbindung zwischen CSS-Designsystem
 * und JavaScript / Mapbox.
 */

export function getThemeColors() {
    const css = getComputedStyle(document.documentElement);

    const color = (name, fallback) =>
        css.getPropertyValue(name).trim() || fallback;

    return {
        land: color('--color-map-land', '#d9c8b3'),
        water: color('--color-map-water', '#8b7355'),
        road: color('--color-map-road', '#e8dcc8'),

        countryBorder: color(
            '--color-map-country-border', '#a68975'
        ),
        regionBorder: color(
            '--color-map-region-border', '#bfa88c'
        ),

        label: color('--color-map-label', '#5c4033'),
        secondaryLabel: color(
            '--color-map-label-secondary', '#6b4423'
        ),
        labelHalo: color(
            '--color-map-label-halo', '#f5f1ed'
        ),

        flightRoute: color(
            '--color-map-route', '#8b261d'
        ),
        roadRoute: color(
            '--color-map-road-route', '#5c3838'
        )
    };
}

/**
 * Überschreibt nur die definierten Farben.
 * Andere Layer-Eigenschaften bleiben erhalten.
 */
export function createThemedMapStyle(originalStyle) {
    const style = structuredClone(originalStyle);
    const colors = getThemeColors();

    const overrides = {
        background: {
            'background-color': colors.land
        },

        water: {
            'fill-color': colors.water
        },

        road: {
            'line-color': colors.road
        },

        'admin-0-boundary': {
            'line-color': colors.countryBorder
        },

        'admin-1-boundary': {
            'line-color': colors.regionBorder
        },

        'place-label': {
            'text-color': colors.label,
            'text-halo-color': colors.labelHalo
        },

        'settlement-label': {
            'text-color': colors.secondaryLabel,
            'text-halo-color': colors.labelHalo
        }
    };

    for (const layer of style.layers ?? []) {
        if (overrides[layer.id]) {
            layer.paint = {
                ...layer.paint,
                ...overrides[layer.id]
            };
        }
    }

    return style;
}
