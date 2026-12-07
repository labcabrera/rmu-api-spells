import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthenticatedRequest, AuthenticatedUser } from './authenticated-request.js';

/** The user JwtAuthGuard authenticated: `@CurrentUser() user: AuthenticatedUser`. */
export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext): AuthenticatedUser => context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);

/**
 * The `Authorization` header of the request, to call another API as the user. A decorator of its own, because
 * `@Headers('authorization')` would document the header as a parameter of the operation, next to its security.
 */
export const CurrentAuthorization = createParamDecorator(
  (_: unknown, context: ExecutionContext): string | undefined =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().headers.authorization,
);
