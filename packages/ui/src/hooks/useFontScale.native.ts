import {useWindowDimensions} from 'react-native'

/** Native: the system text size factor (`PixelRatio.getFontScale()`), live as the setting changes. */
export function useFontScale(): number {
  return useWindowDimensions().fontScale
}
