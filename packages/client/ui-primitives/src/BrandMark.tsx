import type { IconProps } from './icons/props.ts'

/** Native viewBox of the brand mark (width and height in user units). */
export const BRAND_MARK_VIEWBOX = { width: 24, height: 24 }

/** Open-ring "C" stroke path, exported for consumers that compose their own svg around the same geometry. */
export const BRAND_MARK_PATH = 'M19 7.5A8 8 0 1 0 19 16.5'

/**
 * Render the brand mark.
 * @param props.size - width and height in px (default 24).
 * @param props.className - extra class for layout placement.
 * @returns the mark svg (aria-hidden; pair with the wordmark for accessibility).
 */
export function BrandMark({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox={`0 0 ${BRAND_MARK_VIEWBOX.width} ${BRAND_MARK_VIEWBOX.height}`}
      fill="none"
      aria-hidden="true"
    >
      <path d={BRAND_MARK_PATH} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
    </svg>
  )
}
