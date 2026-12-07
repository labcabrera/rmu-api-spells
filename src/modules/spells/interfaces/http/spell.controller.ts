import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBody, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { ApiCreated } from '../../../shared/interfaces/http/created-location.js';
import { ApiErrors } from '../../../shared/interfaces/http/api-errors.decorator.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentAuthorization, CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { SpellDto, SpellPageDto } from './dto/spell.dto.js';
import { CreateSpellDto } from './dto/create-spell.dto.js';
import { UpdateSpellDto } from './dto/update-spell.dto.js';
import { CreateSpellCommand } from '../../application/cqrs/commands/create-spell.command.js';
import { DeleteSpellCommand } from '../../application/cqrs/commands/delete-spell.command.js';
import { UpdateSpellCommand } from '../../application/cqrs/commands/update-spell.command.js';
import { Page } from '../../../shared/application/pagination/page.js';
import { PagedQueryDto } from '../../../shared/interfaces/http/dto/paged-rsql-query.js';
import { GetSpellQuery } from '../../application/cqrs/queries/get-spell.query.js';
import { GetSpellsQuery } from '../../application/cqrs/queries/get-spells.query.js';
import { Spell } from '../../domain/aggregates/spell.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/spells')
@ApiTags('Spells')
export class SpellController {
  constructor(
    private commandBus: CommandBus,
    private queryBus: QueryBus,
  ) {}

  @Get(':id')
  @ApiOperation({
    operationId: 'findSpellById',
    summary: 'Get a spell',
    description: 'Returns one spell. It is read by whoever reads its list: a spell of a private list, only by the owner of the list.',
  })
  @ApiParam({ name: 'id', description: 'Id of the spell', example: '7f3c2a9e-5b1d-4c8a-9e2f-1a6b3d4c5e7f' })
  @ApiOkResponse({ type: SpellDto, description: 'The spell' })
  @ApiErrors({ 403: 'Not readable by the user', 404: 'Spell not found' })
  async findById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId = user.id;
    const roles = user.roles;
    const query = new GetSpellQuery(id, userId, roles);
    const entity = await this.queryBus.execute<GetSpellQuery, Spell>(query);
    return SpellDto.fromEntity(entity);
  }

  @Get('')
  @ApiOperation({
    operationId: 'findSpells',
    summary: 'Search spells',
    description:
      'Returns a page of the spells of the lists the user can read, sorted by name and level. `q` filters them with an RSQL ' +
      'expression, such as `spellListId==<id>` for the spells of one list.',
  })
  @ApiOkResponse({ type: SpellPageDto, description: 'A page of spells, with the totals of the search' })
  @ApiErrors({ 400: 'Invalid RSQL query' })
  async find(@Query() dto: PagedQueryDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetSpellsQuery(dto.q, dto.page, dto.size, userId, roles);
    const page = await this.queryBus.execute<GetSpellsQuery, Page<Spell>>(query);
    const mapped = page.content.map(spell => SpellDto.fromEntity(spell));
    return new Page<SpellDto>(mapped, page.pagination.page, page.pagination.size, page.pagination.totalElements);
  }

  @Post('')
  @ApiBody({ type: CreateSpellDto })
  @ApiOperation({
    operationId: 'createSpell',
    summary: 'Create a spell',
    description:
      'Adds a spell to a spell list, which only the owner of the list or an administrator does. The spell takes the origin of ' +
      'its list. The statuses its effects name are checked against the effect types of the Core API.',
  })
  @ApiCreated(SpellDto, 'The spell that was created')
  @ApiErrors({
    400: 'Invalid data: an effect of the wrong shape (invalid-effect), a status that is not an effect type (unknown-effect-status) or a `basedOn` spell that does not exist (invalid-based-on)',
    403: 'Not the owner of the list or an admin (system lists: admin only)',
    404: 'Spell list not found',
  })
  async create(@Body() dto: CreateSpellDto, @CurrentUser() user: AuthenticatedUser, @CurrentAuthorization() authorization?: string) {
    const command = CreateSpellDto.toCommand(dto, user.id, user.roles, authorization);
    const entity = await this.commandBus.execute<CreateSpellCommand, Spell>(command);
    return SpellDto.fromEntity(entity);
  }

  @Patch(':id')
  @ApiOperation({
    operationId: 'updateSpell',
    summary: 'Update a spell',
    description:
      'Changes the fields that are sent and keeps the others. Only the owner of its list or an administrator changes a spell. ' +
      'Sending another `spellListId` moves the spell to that list, which the user must also be able to change.',
  })
  @ApiParam({ name: 'id', description: 'Id of the spell', example: '7f3c2a9e-5b1d-4c8a-9e2f-1a6b3d4c5e7f' })
  @ApiOkResponse({ type: SpellDto, description: 'The spell after the change' })
  @ApiErrors({
    400: 'Invalid data (invalid-effect, unknown-effect-status, invalid-based-on), or `entitySource` on a spell of a list (spell-source-follows-list)',
    403: 'Not the owner or an admin (system entities: admin only)',
    404: 'Spell not found, or the list it moves to does not exist',
    409: 'Stale version (version-conflict)',
  })
  async updateSettings(
    @Param('id') id: string,
    @Body() dto: UpdateSpellDto,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentAuthorization() authorization?: string,
  ) {
    const command = UpdateSpellDto.toCommand(id, dto, user.id, user.roles, authorization);
    const entity = await this.commandBus.execute<UpdateSpellCommand, Spell>(command);
    return SpellDto.fromEntity(entity);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The spell was deleted' })
  @ApiOperation({
    operationId: 'deleteSpell',
    summary: 'Delete a spell',
    description: 'Deletes a spell. Only the owner of its list or an administrator deletes it.',
  })
  @ApiParam({ name: 'id', description: 'Id of the spell', example: '7f3c2a9e-5b1d-4c8a-9e2f-1a6b3d4c5e7f' })
  @ApiErrors({ 403: 'Not the owner or an admin (system entities: admin only)', 404: 'Spell not found' })
  async delete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = new DeleteSpellCommand(id, userId, roles);
    await this.commandBus.execute(command);
  }
}
