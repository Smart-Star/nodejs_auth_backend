import { TASK_STATUS } from "../utils/constants";

export type Task = {
  id: string;
  title: string;
  status: string;
  user_id: string;
  created_at: Date;
  updated_at: Date;
};

export type DBTaskRow = Task;

export type AdminTask = Task & {
  creator_email: string;
  creator_avatar_url: string | null;
};

export type DBAdminTaskRow = AdminTask;

export type AdminTaskListQuery = {
  search?: string;
  status: string;
};

export type AdminTaskListFilters = {
  search?: string;
  status?: string;
};

export type AdminTaskListResponse = {
  tasks: AdminTask[];
};

export type TaskStatus = (typeof TASK_STATUS)[number];
