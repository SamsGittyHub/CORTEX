import type { IconProps } from './icons/props.ts'
import { BRAND_MARK_PATH } from './BrandMark.tsx'

/** Display options for the brand wordmark. */
export interface BrandWordmarkProps extends IconProps {
  /** Whether to include the leading mark; defaults to true. */
  includeMark?: boolean | undefined
}

/**
 * Render the full brand wordmark.
 * @param props.size - height in px (default 24; width follows the selected artwork).
 * @param props.className - extra class for layout placement.
 * @param props.includeMark - whether to include the leading mark.
 * @returns the wordmark svg (aria-hidden decorative brand art).
 */
export function BrandWordmark({ size = 24, className, includeMark = true }: BrandWordmarkProps) {
  const width = includeMark ? 112 : 80
  return (
    <svg
      width={(size * width) / 24}
      height={size}
      className={className}
      viewBox={includeMark ? '0 0 112 24' : '32 0 80 24'}
      fill="none"
      aria-hidden="true"
    >
      {includeMark && <path d={BRAND_MARK_PATH} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />}
      <text
        x="32"
        y="17.5"
        fill="currentColor"
        fontFamily="inherit"
        fontSize="17"
        fontWeight="700"
        textLength="80"
        lengthAdjust="spacingAndGlyphs"
      >
        CORTEX
      </text>
    </svg>
  )
}
