#!/usr/bin/env node
// Validates the first line of a commit message against Conventional Commits.
// Swap for @commitlint/cli if you need scopes enums, body rules, etc.
import { readFileSync } from 'node:fs'

const file = process.argv[2]
if (!file) process.exit(0)

const header = readFileSync(file, 'utf8').split('\n')[0] ?? ''
const pattern =
  /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([\w./-]+\))?!?: .{1,100}$/

if (!pattern.test(header) && !header.startsWith('Merge ') && !header.startsWith('fixup! ')) {
  console.error(`✖ Commit message must follow Conventional Commits, e.g. "feat(notes): add search".
  Got: "${header}"`)
  process.exit(1)
}
