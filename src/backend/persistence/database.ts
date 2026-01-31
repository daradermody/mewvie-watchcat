import { Database } from 'bun:sqlite';
import path from 'path'

const dataDir = process.env.NODE_ENV === 'production' ? '/var/lib/mewvie-watchcat' : path.resolve(__dirname, '../../../data')

export const db = new Database(`${dataDir}/app_data.sqlite`, { create: true, strict: true })
db.run("PRAGMA journal_mode = WAL;");
