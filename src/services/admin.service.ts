import type { AdminState, Command } from "@/types/admin";
import { cloudRequest } from "./cloud.service";
export const adminService = {
  load: (signal?: AbortSignal) =>
    cloudRequest<AdminState>("adminState", undefined, signal),
  command: (command: Command) => cloudRequest<AdminState>("command", command),
};
