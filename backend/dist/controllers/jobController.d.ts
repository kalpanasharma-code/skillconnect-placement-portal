import type { Request, Response, NextFunction } from "express";
export declare const createJob: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getAllJobs: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getJobById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const updateJob: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const deleteJob: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getRecruiterStats: (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=jobController.d.ts.map