import type { Request, Response, NextFunction } from "express";
export declare const createApplication: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getMyApplications: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getRecruiterApplications: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getJobApplications: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const updateApplicationStatus: (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=applicationController.d.ts.map