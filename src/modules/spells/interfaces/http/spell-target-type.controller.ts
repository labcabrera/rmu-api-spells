import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { ApiErrors } from '../../../shared/interfaces/http/api-errors.decorator.js';
import { SPELL_TARGET_TYPES } from '../../domain/value-objects/spell-area.vo.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/target-types')
@ApiTags('Target types')
export class SpellTargetTypeController {
  @Get()
  @ApiOperation({
    operationId: 'findSpellTargetTypes',
    summary: 'List the spell target types',
    description: 'Returns the kinds of target the area of a spell may name in `targetTypes`, such as `person`, `item` or `location`.',
  })
  @ApiOkResponse({ type: [String], description: 'The target types, as a list of codes' })
  @ApiErrors()
  findTargetTypes(): string[] {
    return SPELL_TARGET_TYPES;
  }
}
