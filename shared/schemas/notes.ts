import { z } from 'zod'
import { MAX_NOTES_LENGTH } from '../types/notes'
import { normalizeNotes } from '../utils/notes'

const FORBIDDEN_CHARACTERS = /[^\P{Cc}\n\t]|\p{Bidi_Control}/u

export const projectNotesSchema = z
  .string()
  .transform(normalizeNotes)
  .pipe(
    z
      .string()
      .max(MAX_NOTES_LENGTH, `Notes are limited to ${MAX_NOTES_LENGTH.toLocaleString('en')} characters`)
      .refine(value => !FORBIDDEN_CHARACTERS.test(value), 'Notes cannot contain control characters'),
  )
