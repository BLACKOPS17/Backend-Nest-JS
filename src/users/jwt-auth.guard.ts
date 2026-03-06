// This tells NestJS:
// Use JWT strategy to protect route.
import { AuthGuard } from '@nestjs/passport';

export class JwtAuthGuard extends AuthGuard('jwt') {}