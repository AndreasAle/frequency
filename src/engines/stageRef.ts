import type { Stage } from './motion-controller'
let current: Stage | null = null
export const setStage = (s: Stage | null) => { current = s }
export const getStage = () => current
