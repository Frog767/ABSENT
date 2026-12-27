import {createSpring} from 'sprungdesign'
import BezierEasing from 'bezier-easing'
// A real critically damped view transition, and two deliberately distinct
// timing curves for the action of reaching into and withdrawing from loot.
export {createSpring}
export const reachIn=BezierEasing(.24,.06,.46,1)
export const reachOut=BezierEasing(.38,0,.72,.94)
