import { action } from '@comwit/state'
import { toggleMark, type Mark } from '@/lib/clinic'
import { marks } from '../model'
import type { MarksActions } from '../types'

export const markActions = action<MarksActions>(({ state }) => {
  class MarkActions {
    private model = state(marks)

    point(hour: number) {
      this.model.hour = hour
    }
    toggle(word: string) {
      const { hour } = this.model
      if (hour !== null) this.model.marks = toggleMark(this.model.marks, { hour, word })
    }
    remove(mark: Mark) {
      this.model.marks = this.model.marks.filter((other) => other.hour !== mark.hour || other.word !== mark.word)
    }
    clear() {
      this.model.marks = []
      this.model.hour = null
    }
  }
  return new MarkActions()
})
