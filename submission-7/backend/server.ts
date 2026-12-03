
import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { pool } from "./db.js";
import { validateCreateEntry } from "./validation.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config({ path: "backend/.env" });

const app = express();
const port = Number(process.env.PORT || 3001);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, "../dist");

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

interface LearningEntryRow extends RowDataPacket {
  id: number;
  topic: string;
  date: string;
  learned: string;
  confidence: number;
  category: string;
}

interface CreateEntryBody {
  topic?: unknown;
  date?: unknown;
  learned?: unknown;
  confidence?: unknown;
  category?: unknown;
}

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.get("/api/entries", async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<LearningEntryRow[]>(
      `SELECT id, topic,
              DATE_FORMAT(entry_date, '%Y-%m-%d') AS date,
              learned, confidence, category
       FROM learning_entries
       ORDER BY entry_date DESC, id DESC`
    );

    res.json(rows);
  } catch (error) {
    console.error("GET /api/entries failed:", error);
    res.status(500).json({ message: "Could not load learning entries." });
  }
});

app.post(
  "/api/entries",
  async (req: Request<{}, {}, CreateEntryBody>, res: Response) => {
    const validationError = validateCreateEntry(req.body ?? {});

    // Validation happens before any database operation.
    if (validationError) {
      res.status(400).json({ message: validationError });
      return;
    }

    const { topic, date, learned, confidence, category } = req.body;

    try {
      const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO learning_entries
           (topic, entry_date, learned, confidence, category)
         VALUES (?, ?, ?, ?, ?)`,
        [
          (topic as string).trim(),
          date as string,
          (learned as string).trim(),
          confidence as number,
          (category as string).trim(),
        ]
      );

      res.status(201).json({
        id: result.insertId,
        topic: (topic as string).trim(),
        date: date as string,
        learned: (learned as string).trim(),
        confidence: confidence as number,
        category: (category as string).trim(),
      });
    } catch (error) {
      console.error("POST /api/entries failed:", error);
      res.status(500).json({ message: "Could not save the learning entry." });
    }
  }
);

// Serve the React production build.
app.use(express.static(distPath));

// Support direct navigation to React Router pages.
app.get("*", (_req: Request, res: Response) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Learning App running on port ${port}`);
});
