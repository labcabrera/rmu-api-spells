import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { PaginationDto } from '../../../../shared/interfaces/http/dto/page.dto.js';
import { SpellList } from '../../../domain/aggregates/spell-list.js';
import type { ListType } from '../../../domain/value-objects/list-type.vo.js';
import type { RealmType } from '../../../domain/value-objects/realm-type.vo.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'A spell list: a group of spells of one or two realms that a character learns together.' })
export class SpellListDto {
  @ApiProperty({ description: 'Id of the spell list', example: '7f3c2a9e-5b1d-4c8a-9e2f-1a6b3d4c5e7f' })
  id: string;

  @ApiProperty({
    type: [String],
    description: 'Realms of the list: one, or two for a hybrid profession',
    example: ['channeling'],
  })
  realms: RealmType[];

  @ApiProperty({ type: String, description: 'Deprecated: the first of `realms`', example: 'channeling', deprecated: true })
  realm: RealmType;

  @ApiProperty({ type: String, description: 'Type of the spell list: open, closed, base or evil', example: 'open' })
  type: ListType;

  @ApiProperty({ type: String, nullable: true, description: 'Stable code of a book list (slug of its name)', example: 'fire-law' })
  code: string | null;

  @ApiProperty({ type: String, nullable: true, description: 'Section of the rulebook a book list comes from', example: '7.2' })
  bookSection: string | null;

  @ApiProperty({
    type: String,
    description: 'Id of the profession of a `base` list, in the Core API; null in the others',
    required: false,
    nullable: true,
    example: 'magician',
  })
  professionId?: string | null;

  @ApiProperty({
    description: 'Who reads the list and its spells: everybody (`public`) or only its owner (`private`)',
    example: 'public',
    enum: ['public', 'private'],
  })
  accessType: string;

  @ApiProperty({
    type: String,
    enum: ENTITY_SOURCES,
    description: 'Origin of the list: `system` (rulebook) lists and their spells are changed only by an admin',
    example: 'user',
  })
  entitySource: EntitySource;

  @ApiProperty({
    description: 'Id of the user that created the list: only this user (or an admin) changes it and its spells',
    example: 'b3a1c2d4-0000-4000-8000-000000000000',
  })
  owner: string;

  @ApiProperty({ type: Date, description: 'Creation time', example: '2026-10-24T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ type: Date, nullable: true, description: 'Time of the last change; null if it never changed', example: null })
  updatedAt: Date | null;

  @ApiProperty({ description: 'Name of the spell list', example: 'Fire Law' })
  name: string;

  @ApiProperty({
    type: String,
    description: 'Description of the spell list; null without one',
    nullable: true,
    example: 'Spells that create and control fire',
  })
  description: string | null;

  @ApiProperty({
    type: String,
    description: 'Image URL of the spell list; null without one',
    nullable: true,
    example: 'https://example.com/images/spell-lists/fire-law.jpg',
  })
  imageUrl: string | null;

  @ApiProperty({ description: 'Version of optimistic concurrency: send it back in the PATCH to detect a concurrent change', example: 0 })
  version: number;

  static fromEntity(entity: SpellList): SpellListDto {
    const dto = new SpellListDto();
    dto.id = entity.id;
    dto.version = entity.version;
    dto.realms = entity.realms;
    dto.realm = entity.realms[0];
    dto.type = entity.type;
    dto.code = entity.code;
    dto.bookSection = entity.bookSection;
    dto.professionId = entity.professionId ?? null;
    dto.accessType = entity.accessType;
    dto.entitySource = entity.entitySource;
    dto.owner = entity.owner;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt ?? null;
    dto.name = entity.name;
    dto.description = entity.description;
    dto.imageUrl = entity.imageUrl;
    return dto;
  }
}

@ApiSchema({ description: 'A page of spell lists.' })
export class SpellListPageDto {
  @ApiProperty({ type: [SpellListDto], description: 'Spell lists of the page' })
  content: SpellListDto[];
  @ApiProperty({
    type: PaginationDto,
    description: 'Page, size and totals of the search',
  })
  pagination: PaginationDto;
}
