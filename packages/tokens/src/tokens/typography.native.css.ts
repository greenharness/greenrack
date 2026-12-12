// Native build of typography.css.ts: the `react-native` export condition of
// `./tokens/typography.css` points here (type-presets.css.ts imports that subpath,
// not the relative file, so the presets follow it). The name ends in `.css.ts`
// so the StyleX plugin can hash it where a web build scans this directory.
// react-strict-dom resolves `rem` on native as fontScale * 16 * value, and React
// Native's Text scales the size again, so a rem size renders at fontScale
// squared. In px the size is fontScale-free here and Text scales it once.
// Keys and order mirror typography.css.ts; a unit test and the drift check hold them.
import {css} from 'react-strict-dom'

export const typography = css.defineVars({
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif',
  fontFamilyMono: '"SF Mono", "Fira Code", "Fira Mono", "Roboto Mono", "Courier New", monospace',
  fontSizeXs: '12px',
  fontSizeSm: '14px',
  fontSizeMd: '16px',
  fontSizeLg: '18px',
  fontSizeXl: '20px',
  fontSizeHeading: '24px',
  fontWeightNormal: '400',
  fontWeightMedium: '500',
  fontWeightSemibold: '600',
  fontWeightBold: '700',
  lineHeight: '1.5',
})

export const typeScale = css.defineVars({
  // 9-step font size scale
  fontSize1: '12px', // 12px — captions, badges
  fontSize2: '13px', // 13px — small UI
  fontSize3: '14px', // 14px — default UI (buttons, inputs)
  fontSize4: '16px', // 16px — body text
  fontSize5: '18px', // 18px — body-lg
  fontSize6: '20px', // 20px — subheading
  fontSize7: '24px', // 24px — heading-sm
  fontSize8: '30px', // 30px — heading-md
  fontSize9: '36px', // 36px — heading-lg

  // Matched line-heights
  lineHeight1: '16px', // 16px
  lineHeight2: '20px', // 20px
  lineHeight3: '20px', // 20px
  lineHeight4: '24px', // 24px
  lineHeight5: '24px', // 24px
  lineHeight6: '28px', // 28px
  lineHeight7: '32px', // 32px
  lineHeight8: '36px', // 36px
  lineHeight9: '44px', // 44px

  // Fluid display sizes
  displaySm: 'clamp(2.25rem, 1.5rem + 2vw, 3rem)', // 36–48px
  displayMd: 'clamp(2.75rem, 1.75rem + 2.5vw, 3.75rem)', // 44–60px
  displayLg: 'clamp(3.5rem, 2rem + 3.5vw, 4.5rem)', // 56–72px

  // Letter-spacing
  letterSpacingTight: '-0.02em',
  letterSpacingNormal: '0',
  letterSpacingWide: '0.04em',
})
