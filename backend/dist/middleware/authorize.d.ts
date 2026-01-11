import type { Request, Response, NextFunction } from "express";
type Role = "student" | "recruiter" | "admin";
export declare const authorize: (...allowedRoles: Role[]) => (req: Request, res: Response, next: NextFunction) => void;
export {};
//# sourceMappingURL=authorize.d.ts.map