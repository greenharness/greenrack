/**
 * `@greenharness/greenrack-ui/charts` — data charts.
 *
 * Charts are a family (BarChart now; a sparkline or a line chart can follow)
 * with conventions of their own: a visible legend, a visually hidden data
 * table beside the role="img" drawing, tones that hold 3:1 against the card.
 * They live behind this subpath so the root stays the general component set
 * and a later chart that brings a dependency does not put it in the root's
 * graph (same reasoning as `@greenharness/greenrack-ui/table`).
 *
 *   import {BarChart} from '@greenharness/greenrack-ui/charts'
 */
export {
  BarChart,
  type BarChartProps,
  type BarChartSeries,
  type BarChartDatum,
  type BarChartTone,
} from './components/BarChart/BarChart'
export {niceScale, type Scale as BarChartScale} from './components/BarChart/scale'
