import type { IUser } from "../models/User";
interface JWTPayload {
    userId: string;
    email: string;
    role: string;
}
export declare const generateToken: (user: IUser) => string;
export declare const verifyToken: (token: string) => JWTPayload;
export {};
//# sourceMappingURL=jwt.d.ts.map