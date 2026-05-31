import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import pg from 'pg';
const { Pool } = pg;
import * as E from 'fp-ts/lib/Either.js';
import { pipe } from 'fp-ts/lib/function.js';

const app = express();

// Enable clean CORS on our new dedicated port
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json());

// Stable local Postgres Docker connection settings
const pool = new Pool({
  user: 'admin',
  host: '127.0.0.1',
  database: 'security_audits',
  password: 'supersecretpassword',
  port: 5432,
  connectionTimeoutMillis: 5000
});

const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS security_events (
        id SERIAL PRIMARY KEY,
        event_time TIMESTAMP NOT NULL,
        event_source VARCHAR(100) NOT NULL,
        event_name VARCHAR(100) NOT NULL,
        user_identity VARCHAR(200) NOT NULL,
        severity VARCHAR(20) NOT NULL,
        ai_remediation TEXT NOT NULL
      );
    `);
  } catch (err) {
    console.error("Database connection failed. Make sure Docker Desktop is open and running.", err);
  }
};
initDb();

interface CloudTrailLog {
  eventTime: string;
  eventSource: string;
  eventName: string;
  userIdentity: { arn: string };
}

const validateLog = (log: any): E.Either<string, CloudTrailLog> => {
  if (!log.eventSource || !log.eventName || !log.userIdentity?.arn) {
    return E.left('Malformed log payload: Missing mandatory cloud identifiers.');
  }
  return E.right(log as CloudTrailLog);
};

const determineSeverity = (eventName: string): string => {
  return eventName.includes('Delete') || eventName.includes('Authorize') ? 'CRITICAL' : 'LOW';
};

const generateAIRemediation = (eventName: string, arn: string): string => {
  return `[AI Agent Response] Detected unsafe operation '${eventName}' initiated by ${arn}. Suggested Remediation: Run 'aws iam detach-user-policy --user-name ${arn.split('/').pop()} --policy-arn arn:aws:iam::aws:policy/AdministratorAccess' immediately to isolate threat profile.`;
};

app.get('/api/events', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM security_events ORDER BY event_time DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Database retrieval failed.' });
  }
});

app.post('/api/logs', async (req: Request, res: Response) => {
  const result = pipe(
    req.body,
    validateLog
  );

  if (E.isLeft(result)) {
    res.status(400).json({ error: result.left });
    return;
  }

  const validLog = result.right;
  const severity = determineSeverity(validLog.eventName);
  const aiFix = generateAIRemediation(validLog.eventName, validLog.userIdentity.arn);
  
  try {
    const insertQuery = `
      INSERT INTO security_events (event_time, event_source, event_name, user_identity, severity, ai_remediation)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;
    `;
    const values = [validLog.eventTime, validLog.eventSource, validLog.eventName, validLog.userIdentity.arn, severity, aiFix];
    const dbResult = await pool.query(insertQuery, values);
    
    res.status(201).json({ message: 'Log processed securely via pipeline.', data: dbResult.rows[0] });
    return;
  } catch (dbErr) {
    res.status(500).json({ error: 'Failed to record event to secure storage.' });
    return;
  }
});

// Explicitly bind backend engine process directly to port 5050
app.listen(5050, () => console.log('Backend pipeline engine online on port 5050'));