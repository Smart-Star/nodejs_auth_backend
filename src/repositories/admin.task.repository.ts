import { pool } from "../lib/db";

import {
  Task,
  AdminTask,
  DBTaskRow,
  DBAdminTaskRow,
  AdminTaskListFilters,
} from "../types/task.types";

export const getAllTasks = async (
  filters: AdminTaskListFilters,
): Promise<AdminTask[] | null> => {
  const conditions: string[] = [];
  const values: unknown[] = [];

  let paramIndex = 1;

  if (filters.search) {
    conditions.push(`t.title ILIKE $${paramIndex}`);
    values.push(`%${filters.search}%`);
    paramIndex++;
  }

  if (filters.status) {
    conditions.push(`t.status = $${paramIndex}`);
    values.push(filters.status);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query<DBAdminTaskRow>(
    `SELECT
      t.id,
      t.title,
      t.status,
      t.user_id,
      u.email AS creator_email,
      u.avatar_url AS creator_avatar_url,
      t.created_at,
      t.updated_at
    FROM support_tasks AS t
    JOIN users AS u ON u.id = t.user_id
    ${whereClause}
    ORDER BY t.created_at DESC`,
    values,
  );

  // const result = await pool.query<DBTaskRow>(
  //   `SELECT id, title, status, user_id, created_at, updated_at
  //   FROM support_tasks ${whereClause}
  //   ORDER BY created_at DESC`,
  //   values,
  // );

  return result.rows ?? null;
};

export const updateTaskStatus = async (
  taskId: string,
  status: string,
): Promise<Task | null> => {
  const result = await pool.query<DBTaskRow>(
    `UPDATE support_tasks
    SET status = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING id, title, status, user_id, created_at, updated_at`,
    [status, taskId],
  );

  return result.rows[0] ?? null;
};
