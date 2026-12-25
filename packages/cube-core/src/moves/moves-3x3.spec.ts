import { describe, expect, it } from 'vitest'

import { applyAlgorithm } from '../algorithm/operations'

// Checks the turn tables against geometry: each sticker is a point in space
// with an outward direction, and a turn rotates the stickers of its layers.
// Nothing here comes from the tables, so a cycle in the wrong direction fails.

type Vector = readonly [number, number, number]

// Outward direction, then the directions of growing row and column.
const FACES: readonly (readonly [Vector, Vector, Vector])[] = [
  [
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 0],
  ], // U
  [
    [0, 0, 1],
    [0, -1, 0],
    [1, 0, 0],
  ], // F
  [
    [1, 0, 0],
    [0, -1, 0],
    [0, 0, -1],
  ], // R
  [
    [0, -1, 0],
    [0, 0, -1],
    [1, 0, 0],
  ], // D
  [
    [-1, 0, 0],
    [0, -1, 0],
    [0, 0, 1],
  ], // L
  [
    [0, 0, -1],
    [0, -1, 0],
    [-1, 0, 0],
  ], // B
]

const STICKERS = FACES.flatMap(([out, down, right]) =>
  Array.from({ length: 9 }, (_, i) => {
    const row = Math.floor(i / 3) - 1
    const col = (i % 3) - 1
    const at = (k: 0 | 1 | 2): number => out[k] + row * down[k] + col * right[k]
    return { position: [at(0), at(1), at(2)] as Vector, out }
  }),
)

// A quarter turn clockwise, seen from the positive end of the axis.
const QUARTER: readonly ((v: Vector) => Vector)[] = [
  ([x, y, z]) => [x, z, -y],
  ([x, y, z]) => [-z, y, x],
  ([x, y, z]) => [y, -x, z],
]

// Axis (0 = x to the right, 1 = y up, 2 = z to the front), layers, quarter turns.
const TURNS: readonly (readonly [string, 0 | 1 | 2, readonly number[], 1 | 3])[] = [
  ['U', 1, [1], 1],
  ['D', 1, [-1], 3],
  ['F', 2, [1], 1],
  ['B', 2, [-1], 3],
  ['R', 0, [1], 1],
  ['L', 0, [-1], 3],
  ['M', 0, [0], 3],
  ['E', 1, [0], 3],
  ['S', 2, [0], 1],
  ['Uw', 1, [0, 1], 1],
  ['Dw', 1, [-1, 0], 3],
  ['Fw', 2, [0, 1], 1],
  ['Bw', 2, [-1, 0], 3],
  ['Rw', 0, [0, 1], 1],
  ['Lw', 0, [-1, 0], 3],
  ['x', 0, [-1, 0, 1], 1],
  ['y', 1, [-1, 0, 1], 1],
  ['z', 2, [-1, 0, 1], 1],
]

const key = (position: Vector, out: Vector): string =>
  // `+ 0` turns -0 into 0.
  [...position, ...out].map((n) => n + 0).join()

const INDEX = new Map(STICKERS.map(({ position, out }, i) => [key(position, out), i]))

// 54 different characters, so that every sticker can be told apart.
const LABELS = Array.from({ length: 54 }, (_, i) => String.fromCharCode(0x100 + i)).join('')

describe('turns move every sticker as on a real cube', () => {
  it.each(TURNS)('%s', (move, axis, layers, quarters) => {
    const expected = [...LABELS]
    STICKERS.forEach(({ position, out }, from) => {
      if (!layers.includes(position[axis])) return
      let [p, o] = [position, out]
      for (let i = 0; i < quarters; i++) [p, o] = [QUARTER[axis]!(p), QUARTER[axis]!(o)]
      expected[INDEX.get(key(p, o))!] = LABELS[from]!
    })
    expect(applyAlgorithm(LABELS, move)).toBe(expected.join(''))
  })
})
