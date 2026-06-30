export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export type JwtPayload = {
  sub: string;
  email: string;
  username: string;
  role: Role;
};
