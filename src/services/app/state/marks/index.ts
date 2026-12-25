'use client'

export * from './types'

import { create } from '@comwit/state'
import { markActions } from './actions/mark'
import { marks } from './model'
import type { MarksActions, MarksState } from './types'

export const useMarks = create<MarksState, MarksActions>(marks, { actions: [markActions] })
