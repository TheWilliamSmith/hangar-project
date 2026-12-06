import { cellsToPath, ditherMask } from './pixel-art'

export const ART_COLUMNS = 84
export const ART_ROWS = 34

const ICON_VIEWBOX = 24
const LOGO_SIZE = 20
const LOGO_X = ART_COLUMNS - LOGO_SIZE - 7
const LOGO_Y = (ART_ROWS - LOGO_SIZE) / 2
const BAND = 5
const STEP_WIDTH = 14
const DITHER = { start: 8, span: 30, slope: 0.5 }

function stepsPath(): string {
  const steps: string[] = []
  for (let top = 0; top < ART_ROWS; top += BAND) {
    const left = DITHER.start + top * DITHER.slope - 2
    steps.push(`M${left} ${top}h${STEP_WIDTH}v${BAND}h-${STEP_WIDTH}z`)
  }
  return steps.join('')
}

function linesPath(): string {
  const lines: string[] = []
  for (let top = BAND; top < ART_ROWS; top += BAND) {
    lines.push(`M0 ${top - 0.06}h${ART_COLUMNS}v0.12h-${ART_COLUMNS}z`)
  }
  return lines.join('')
}

export const ART_DITHER = cellsToPath(ART_COLUMNS, ART_ROWS, ditherMask(DITHER))
export const ART_STEPS = stepsPath()
export const ART_LINES = linesPath()
export const ART_LOGO_TRANSFORM = `translate(${LOGO_X} ${LOGO_Y}) scale(${LOGO_SIZE / ICON_VIEWBOX})`
