/** Spinning brand mark for the running Chat status. */
import { BrandMark } from '@cortex-ai/cortex-client-ui-primitives'
import css from './ChatView.module.css'

/**
 * Render the decorative running icon; CSS owns the rotation and disables it under reduced motion.
 * @returns the brand mark in a fixed-size, assistive-technology-hidden box.
 */
export function RunningIndicator() {
  return (
    <span className={css.runningIcon} aria-hidden="true">
      <BrandMark size={14} className={css.runningMark} />
    </span>
  )
}
