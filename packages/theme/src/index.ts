import { createTheme, type MantineThemeOverride, rem } from '@mantine/core'
import { fontDisplay, fontMono, fontSans, radius, shadow } from './tokens'

export * from './tokens'

/** 10-step amber/brand scale derived from brand #BE6E16. */
const amber: [string, string, string, string, string, string, string, string, string, string] = [
  '#FBEFD6',
  '#F6E0B6',
  '#EFC988',
  '#EDA233',
  '#DC8B22',
  '#BE6E16',
  '#A95F12',
  '#99560E',
  '#7E450B',
  '#623508',
]

/** Warm neutral scale. */
const sand: [string, string, string, string, string, string, string, string, string, string] = [
  '#F7F2E8',
  '#F3EEE3',
  '#F1ECDF',
  '#E9E2D3',
  '#D8CFBB',
  '#948F84',
  '#585E68',
  '#33353C',
  '#21232B',
  '#14161C',
]

export const relayTheme: MantineThemeOverride = createTheme({
  primaryColor: 'amber',
  primaryShade: { light: 5, dark: 5 },
  colors: { amber, sand },
  white: '#FFFFFF',
  black: '#14161C',
  fontFamily: fontSans,
  fontFamilyMonospace: fontMono,
  headings: {
    fontFamily: fontDisplay,
    fontWeight: '700',
    sizes: {
      h1: { fontSize: rem(34), lineHeight: '1.1', fontWeight: '800' },
      h2: { fontSize: rem(24), lineHeight: '1.15', fontWeight: '700' },
      h3: { fontSize: rem(18), lineHeight: '1.2', fontWeight: '600' },
    },
  },
  defaultRadius: 'md',
  radius: {
    xs: rem(radius.sm),
    sm: rem(radius.base),
    md: rem(radius.base),
    lg: rem(14),
    xl: rem(radius.card),
  },
  shadows: { card: shadow.card, pop: shadow.pop },
  components: {
    Card: { defaultProps: { radius: 'xl', withBorder: true } },
    Button: { defaultProps: { radius: 'sm' }, styles: { root: { fontWeight: 600 } } },
    Paper: { defaultProps: { radius: 'lg' } },
  },
})

export default relayTheme
