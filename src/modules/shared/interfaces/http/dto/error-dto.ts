import { ApiProperty, ApiSchema } from '@nestjs/swagger';

@ApiSchema({ description: 'An error of the API.' })
export class ErrorDto {
  @ApiProperty({ description: 'HTTP status code', example: 404 })
  statusCode: number;

  @ApiProperty({ description: 'Error class', example: 'NotFoundError' })
  error: string;

  @ApiProperty({
    description:
      'Stable error code for clients: not-found, forbidden, validation, bad-request, conflict, version-conflict, duplicate-key...',
    example: 'not-found',
  })
  code: string;

  @ApiProperty({
    description: 'Error message; a list of messages for request validation errors',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'Spell 7f3c2a9e-5b1d-4c8a-9e2f-1a6b3d4c5e7f not found',
  })
  message: string | string[];

  @ApiProperty({ description: 'When the error happened', example: '2026-10-24T10:00:00.000Z' })
  timestamp: string;

  @ApiProperty({ description: 'Request path, without the query string', example: '/v1/spells/7f3c2a9e-5b1d-4c8a-9e2f-1a6b3d4c5e7f' })
  path: string;
}
