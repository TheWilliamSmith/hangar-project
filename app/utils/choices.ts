import type { Component } from 'vue'

export interface ChoiceOption<T extends string> {
  value: T
  label: string
  hint: string
  icon: Component
}
