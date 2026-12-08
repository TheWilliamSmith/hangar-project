export interface ChartSeries {
  key: string
  label: string
  color: string
  values: number[]
  area?: boolean
  dashed?: boolean
}

export interface RankedRow {
  key: string
  label: string
  value: number
  display: string
  title?: string
}

export interface Segment {
  key: string
  label: string
  value: number
  color: string
  ink: string
  hint?: string
}
