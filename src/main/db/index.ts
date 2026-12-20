import initSqlJs from 'sql.js'
import type { Database } from 'sql.js'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'
import { SCHEMA } from './schema'

let db: Database
let dbFilePath: string

// Load the sql.js WASM binary from node_modules — works in dev and packaged apps
// that include node_modules (or copy the WASM file to resources for production).
function wasmPath(): string {
  return join(app.getAppPath(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm')
}

export async function initDb(): Promise<void> {
  dbFilePath = join(app.getPath('userData'), 'studypanda.db')
  const SQL = await initSqlJs({ wasmBinary: readFileSync(wasmPath()) })

  db = existsSync(dbFilePath)
    ? new SQL.Database(readFileSync(dbFilePath))
    : new SQL.Database()

  db.exec(SCHEMA)
  persistDb()
}

export function getDb(): Database {
  if (!db) throw new Error('DB not initialized')
  return db
}

export function persistDb(): void {
  const data = db.export()
  writeFileSync(dbFilePath, Buffer.from(data))
}

// Debounced persist: coalesces bursts of writes into a single disk flush.
// before-quit calls persistDb() directly to guarantee final state hits disk.
let persistTimer: NodeJS.Timeout | null = null
function schedulePersist(): void {
  if (persistTimer) return
  persistTimer = setTimeout(() => {
    persistTimer = null
    persistDb()
  }, 1500)
}

// Convenience wrapper: run one-shot query and return first row as plain object
export function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: (string | number | null)[] = []
): T | null {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const result = stmt.step() ? (stmt.getAsObject() as T) : null
  stmt.free()
  return result
}

// Convenience wrapper: run query and return all rows
export function queryAll<T = Record<string, unknown>>(
  sql: string,
  params: (string | number | null)[] = []
): T[] {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const rows: T[] = []
  while (stmt.step()) rows.push(stmt.getAsObject() as T)
  stmt.free()
  return rows
}

// Convenience wrapper: execute a write and queue a debounced persist
export function exec(sql: string, params: (string | number | null)[] = []): void {
  const stmt = db.prepare(sql)
  stmt.run(params)
  stmt.free()
  schedulePersist()
}

// Seed the DB from JSON files on first run
export function seedCards(): void {
  const existing = queryOne<{ n: number }>('SELECT COUNT(*) AS n FROM cards')
  if (existing && existing.n > 0) return

  const dataDir = join(app.getAppPath(), 'resources', 'data')

  const hsk1: ChineseCardContent[] = JSON.parse(
    readFileSync(join(dataDir, 'hsk1.json'), 'utf-8')
  )
  const facts: FactCardContent[] = JSON.parse(
    readFileSync(join(dataDir, 'fun_facts.json'), 'utf-8')
  )
  const physical: PhysicalCardContent[] = JSON.parse(
    readFileSync(join(dataDir, 'physical_prompts.json'), 'utf-8')
  )

  db.exec('BEGIN TRANSACTION')
  const stmt = db.prepare('INSERT INTO cards (type, content) VALUES (?, ?)')
  for (const w of hsk1) stmt.run(['chinese', JSON.stringify(w)])
  for (const f of facts) stmt.run(['fact', JSON.stringify(f)])
  for (const p of physical) stmt.run(['physical', JSON.stringify(p)])
  stmt.free()
  db.exec('COMMIT')

  persistDb()
}

export interface ChineseCardContent {
  hanzi: string
  pinyin: string
  definition: string
  example_zh?: string
  example_en?: string
  hsk_level: number
}

export interface FactCardContent {
  title: string
  body: string
  category: string
}

export interface PhysicalCardContent {
  exercise: string
  count: number | null
  duration: number | null
  instruction: string
}

export interface Card {
  id: number
  type: 'chinese' | 'fact' | 'physical'
  content: string
}
