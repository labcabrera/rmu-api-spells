import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBody, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { ApiCreated } from '../../../shared/interfaces/http/created-location.js';
import { ApiErrors } from '../../../shared/interfaces/http/api-errors.decorator.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { GetSpellListQuery } from '../../application/cqrs/queries/get-spell-list.query.js';
import { GetSpellListsQuery } from '../../application/cqrs/queries/get-spell-lists.query.js';
import { SpellListDto, SpellListPageDto } from './dto/spell-list.dto.js';
import { SpellList } from '../../domain/aggregates/spell-list.js';
import { CreateSpellListDto } from './dto/create-spell-list.dto.js';
import { UpdateSpellListDto } from './dto/update-spell-list.dto.js';
import { CreateSpellListCommand } from '../../application/cqrs/commands/create-spell-list.command.js';
import { DeleteSpellListCommand } from '../../application/cqrs/commands/delete-spell-list.command.js';
import { UpdateSpellListCommand } from '../../application/cqrs/commands/update-spell-list.command.js';
import { Page } from '../../../shared/application/pagination/page.js';
import { CatalogPagedQueryDto } from '../../../shared/interfaces/http/dto/paged-rsql-query.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/spell-lists')
@ApiTags('Spell lists')
export class SpellListController {
  constructor(
    private commandBus: CommandBus,
    private queryBus: QueryBus,
  ) {}

  @Get(':id')
  @ApiOperation({
    operationId: 'findSpellListById',
    summary: 'Get a spell list',
    description: 'Returns one spell list. A private list is read only by its owner and by an administrator.',
  })
  @ApiParam({ name: 'id', description: 'Id of the spell list', example: '7f3c2a9e-5b1d-4c8a-9e2f-1a6b3d4c5e7f' })
  @ApiOkResponse({ type: SpellListDto, description: 'The spell list' })
  @ApiErrors({ 403: 'Not readable by the user', 404: 'Spell list not found' })
  async findById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId = user.id;
    const roles = user.roles;
    const query = new GetSpellListQuery(id, userId, roles);
    const entity = await this.queryBus.execute<GetSpellListQuery, SpellList>(query);
    return SpellListDto.fromEntity(entity);
  }

  @Get('')
  // The lists are a catalog loaded whole (171 in the books), so the page goes up to 1000 (spec 056).
  @ApiOperation({
    operationId: 'findSpellLists',
    summary: 'Search spell lists',
    description:
      'Returns a page of the spell lists the user can read, sorted by name: the public ones and their own, or all of them for ' +
      'an administrator. `q` filters them with an RSQL expression. A page takes up to 1000 lists, so a client can load the ' +
      'whole catalog at once.',
  })
  @ApiOkResponse({ type: SpellListPageDto, description: 'A page of spell lists, with the totals of the search' })
  @ApiErrors({ 400: 'Invalid RSQL query' })
  async find(@Query() dto: CatalogPagedQueryDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetSpellListsQuery(dto.q, dto.page, dto.size, userId, roles);
    const page = await this.queryBus.execute<GetSpellListsQuery, Page<SpellList>>(query);
    const mapped = page.content.map(spellList => SpellListDto.fromEntity(spellList));
    return new Page<SpellListDto>(mapped, page.pagination.page, page.pagination.size, page.pagination.totalElements);
  }

  @Post('')
  @ApiBody({ type: CreateSpellListDto })
  @ApiOperation({
    operationId: 'createSpellList',
    summary: 'Create a spell list',
    description:
      'Creates a spell list owned by the user, without spells. Its name must be unique among the lists of the user. A base ' +
      'list needs the profession it belongs to, and only an administrator creates a `system` list.',
  })
  @ApiCreated(SpellListDto, 'The spell list that was created')
  @ApiErrors({
    400: 'Invalid data, such as a base list without a profession or two equal realms (invalid-realms)',
    403: 'The user cannot create lists, or asks for `system` without being an admin (system-entity-admin-only)',
    409: 'The user already has a list with that name (name-in-use)',
  })
  async create(@Body() dto: CreateSpellListDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = CreateSpellListDto.toCommand(dto, userId, roles);
    const entity = await this.commandBus.execute<CreateSpellListCommand, SpellList>(command);
    return SpellListDto.fromEntity(entity);
  }

  @Patch(':id')
  @ApiOperation({
    operationId: 'updateSpellList',
    summary: 'Update a spell list',
    description:
      'Changes the fields that are sent and keeps the others. Only the owner of the list or an administrator changes it, and ' +
      'only an administrator changes a `system` list. When the origin of the list changes, its spells take the new one.',
  })
  @ApiParam({ name: 'id', description: 'Id of the spell list', example: '7f3c2a9e-5b1d-4c8a-9e2f-1a6b3d4c5e7f' })
  @ApiOkResponse({ type: SpellListDto, description: 'The spell list after the change' })
  @ApiErrors({
    400: 'Bad request, invalid data',
    403: 'Not the owner or an admin (system entities: admin only)',
    404: 'Spell list not found',
    409: 'Stale version (version-conflict) or name in use',
  })
  async updateSettings(@Param('id') id: string, @Body() dto: UpdateSpellListDto, @CurrentUser() user: AuthenticatedUser) {
    const command = UpdateSpellListDto.toCommand(id, dto, user.id, user.roles);
    const entity = await this.commandBus.execute<UpdateSpellListCommand, SpellList>(command);
    return SpellListDto.fromEntity(entity);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The spell list was deleted' })
  @ApiOperation({
    operationId: 'deleteSpellList',
    summary: 'Delete a spell list',
    description:
      'Deletes a spell list that has no spells. Only its owner or an administrator deletes it, and only an administrator ' +
      'deletes a `system` list.',
  })
  @ApiParam({ name: 'id', description: 'Id of the spell list', example: '7f3c2a9e-5b1d-4c8a-9e2f-1a6b3d4c5e7f' })
  @ApiErrors({
    403: 'Not the owner or an admin (system entities: admin only)',
    404: 'Spell list not found',
    409: 'The spell list still has spells (has-spells)',
  })
  async delete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = new DeleteSpellListCommand(id, userId, roles);
    await this.commandBus.execute(command);
  }
}
