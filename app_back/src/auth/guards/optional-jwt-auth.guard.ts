import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers.authorization?.split(' ')[1];
    if (!token) {
      return true;
    }
    try {
      const result = (await super.canActivate(context)) as boolean;
      return result;
    } catch {
      return true;
    }
  }

  handleRequest(err, user) {
    return user || null;
  }
}