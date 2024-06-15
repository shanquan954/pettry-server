export interface JwtPayload {
  sub: number;
  version: string;
  exp: number;
  tag: 'refresh' | 'access';
}
