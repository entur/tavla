import type { Config } from 'tailwindcss'

const dataColors = {
    azure: 'var(--data-visualization-azure)',
    blue: 'var(--data-visualization-blue)',
    coral: 'var(--data-visualization-coral)',
    jungle: 'var(--data-visualization-jungle)',
    lavender: 'var(--data-visualization-lavender)',
    lilac: 'var(--data-visualization-lilac)',
    peach: 'var(--data-visualization-peach)',
    spring: 'var(--data-visualization-spring)',
}

const transportModes = {
    air: 'var(--air-color)',
    bicycle: 'var(--mobility-color)',
    bus: 'var(--bus-color)',
    'regional-bus': 'var(--regional-bus-color)',
    cableway: 'var(--cableway-color)',
    citybike: 'var(--mobility-color)',
    coach: 'var(--coach-color)',
    funicular: 'var(--funicular-color)',
    lift: 'var(--cableway-color)',
    metro: 'var(--metro-color)',
    mobility: 'var(--mobility-color)',
    monorail: 'var(--tram-color)',
    rail: 'var(--rail-color)',
    taxi: 'var(--taxi-color)',
    tram: 'var(--tram-color)',
    trolleybus: 'var(--bus-color)',
    unknown: 'var(--unknown-color)',
    water: 'var(--water-color)',
}

const transportModesTransparent = {
    'air-transparent': 'var(--air-color-transparent)',
    'bus-transparent': 'var(--bus-color-transparent)',
    'regional-bus-transparent': 'var(--regional-bus-color-transparent)',
    'cableway-transparent': 'var(--cableway-color-transparent)',
    'coach-transparent': 'var(--coach-color-transparent)',
    'funicular-transparent': 'var(--funicular-color-transparent)',
    'lift-transparent': 'var(--cableway-color-transparent)',
    'metro-transparent': 'var(--metro-color-transparent)',
    'monorail-transparent': 'var(--tram-color-transparent)',
    'rail-transparent': 'var(--rail-color-transparent)',
    'taxi-transparent': 'var(--taxi-color-transparent)',
    'tram-transparent': 'var(--tram-color-transparent)',
    'trolleybus-transparent': 'var(--bus-color-transparent)',
    'water-transparent': 'var(--water-color-transparent)',
}

module.exports = {
    content: [
        './app/**/*.{js,ts,jsx,tsx,mdx}',
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        container: {
            center: true,
            padding: {
                DEFAULT: '2rem',
                md: '0.5rem',
            },
            screens: {
                '2xl': '1536px',
            },
        },

        extend: {
            screens: {
                '3xl': '1920px',
            },
            backgroundColor: {
                primary: 'var(--main-background-color)',
                secondary: 'var(--secondary-background-color)',
                tertiary: 'var(--tertiary-background-color)',
                contrast: 'var(--contrast-background-color)',
                grey40: 'var(--grey40)',
                grey30: 'var(--grey30)',
                grey10: 'var(--grey10)',
                blue20: 'var(--blue20)',
                blue10: 'var(--blue10)',
                peach20: 'var(--peach20)',
                sky10: 'var(--sky10)',
                negativeDeep: 'var(--fill-negative-deep)',
                negativeContrast: 'var(--fill-negative-contrast)',
                negativeMuted: 'var(--fill-negative-muted)',
                tintLight: 'var(--fill-background-tint-light)',
                coral: 'var(--standard-coral)',
                hoverContrast: 'var(--fill-primary-hover-contrast)',
            },
            colors: {
                background: 'var(--main-background-color)',
                primary: 'var(--main-text-color)',
                secondary: 'var(--secondary-text-color)',
                tertiary: 'var(--tertiary-text-color)',
                error: 'var(--error-color)',
                success: 'var(--success-color)',
                warning: 'var(--warning-color)',
                highlight: 'var(--highlight-text-color)',
                'estimated-time': 'var(--error-color)',
                tooltip: 'var(--tooltip-color)',
                'tooltip-text': 'var(--tooltip-text-color)',
                chipUnselected:
                    'var(--components-chip-standard-text-unselected)',
                ...transportModes,
                ...transportModesTransparent,
                ...dataColors,
            },
            borderRadius: {
                sm: '0.2em',
                DEFAULT: '0.5em',
            },
            ringColor: {
                primary: 'var(--fill-primary-active-light)',
            },
            borderColor: {
                primary: 'var(--divider-color)',
                secondary: 'var(--border-color)',
                chip: 'var(--components-chip-standard-border)',
                strokeNeutral: 'var(--stroke-neutral)',
                strokeContrast: 'var(--stroke-contrast)',
                strokeSubdued: 'var(--stroke-subdued)',
            },
            fontSize: {
                'em-xs': '0.625em',
                'em-sm': '0.75em',
                'em-base': '0.875em',
                'em-lg': '1em',
                'em-xl': '1.25em',
                'em-xl2': '1.5em',
                'em-xl3': '1.75em',
                'em-xl4': '2em',
                'em-xl5': '2.5em',
                'em-situation': '0.65em',
            },
            lineHeight: {
                'em-xs': '0.5625em',
                'em-sm': '0.7em',
                'em-base': '1.1em',
                'em-lg': '1.3em',
                'em-xl': '1.5em',
                'em-situation': '1.1em',
            },
            spacing: {
                'em-0.25': '0.25em',
                'em-0.5': '0.5em',
                'em-0.75': '0.75em',
                'em-1': '1em',
                'em-2': '2em',
                'em-3': '3em',
                md: '16px',
            },
            gridTemplateColumns: {
                'auto-fit-minmax': 'repeat(auto-fit, minmax(60vmin, 1fr))',
            },
            animation: {
                pulse: 'pulse 3s ease-out infinite',
                'feature-in': 'featureIn 0.35s ease-out',
            },
            keyframes: {
                pulse: {
                    '0%': { transform: 'scale(1)', opacity: '1' },
                    '100%': { transform: 'scale(2.4)', opacity: '0' },
                },
                featureIn: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
            },
        },
    },
    safelist: [
        ...Object.keys(transportModes).map((key) => `bg-${key}`),
        ...Object.keys(transportModesTransparent).map((key) => `bg-${key}`),
        ...Object.keys(transportModes).map((key) => `text-${key}`),
    ],

    plugins: [],
    corePlugins: { preflight: false },
} satisfies Config
