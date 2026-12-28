import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';

// The same record interface is used by the local and hosted stores.
export function createStore() {
  const pool = process.env.DATABASE_URL ? new Pool({ connectionString: process.env.DATABASE_URL, max: 4 }) : null;
  const dir = path.resolve(process.env.DATA_DIR || 'work/data');
  let records = {};
  if (!pool) {
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, 'records.json');
    if (fs.existsSync(file)) records = JSON.parse(fs.readFileSync(file, 'utf8'));
  }
  const save = () => {
    const tmp = path.join(dir, 'records.tmp');
    fs.writeFileSync(tmp, JSON.stringify(records));
    fs.renameSync(tmp, path.join(dir, 'records.json'));
  };
  return {
    hosted: !!pool,
    async init() {
      if (pool) await pool.query('CREATE SCHEMA IF NOT EXISTS study_app');
      if (pool) await pool.query(`CREATE TABLE IF NOT EXISTS study_app.records (
        kind text NOT NULL, id text NOT NULL, owner text NOT NULL,
        payload jsonb NOT NULL, file_data bytea, updated_at timestamptz DEFAULT now(),
        PRIMARY KEY (kind,id))`);
    },
    async put(kind, id, owner, payload, file) {
      if (pool) {
        await pool.query(`INSERT INTO study_app.records(kind,id,owner,payload,file_data)
          VALUES($1,$2,$3,$4,$5) ON CONFLICT(kind,id) DO UPDATE SET
          payload=EXCLUDED.payload, file_data=COALESCE(EXCLUDED.file_data,records.file_data), updated_at=now()`,
        [kind,id,owner,JSON.stringify(payload),file || null]);
      } else {
        const key = kind + ':' + id;
        records[key] = { kind,id,owner,payload, file: file ? file.toString('base64') : records[key]?.file };
        save();
      }
    },
    async list(kind, owner) {
      if (pool) {
        const q = await pool.query('SELECT id,owner,payload FROM study_app.records WHERE kind=$1' +
          (owner ? ' AND owner=$2' : '') + ' ORDER BY updated_at DESC', owner ? [kind,owner] : [kind]);
        return q.rows;
      }
      return Object.values(records).filter(r => r.kind === kind && (!owner || r.owner === owner))
        .map(({id,owner,payload}) => ({id,owner,payload})).reverse();
    },
    async get(kind,id,owner,withFile=false) {
      if (pool) {
        const q = await pool.query('SELECT id,owner,payload' + (withFile ? ',file_data' : '') +
          ' FROM study_app.records WHERE kind=$1 AND id=$2 AND owner=$3', [kind,id,owner]);
        return q.rows[0] || null;
      }
      const r = records[kind + ':' + id];
      return r && r.owner === owner ? { id,owner,payload:r.payload, file_data:withFile && r.file ? Buffer.from(r.file,'base64') : null } : null;
    },
    async remove(kind,id,owner) {
      if (pool) await pool.query('DELETE FROM study_app.records WHERE kind=$1 AND id=$2 AND owner=$3',[kind,id,owner]);
      else if (records[kind+':'+id]?.owner === owner) { delete records[kind+':'+id]; save(); }
    },
    async close() { if (pool) await pool.end(); }
  };
}
