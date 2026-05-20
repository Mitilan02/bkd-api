export type UserRole = "user" | "admin";

export interface User {
    id: number;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}