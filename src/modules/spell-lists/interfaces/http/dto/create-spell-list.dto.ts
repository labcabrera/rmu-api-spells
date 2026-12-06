import { ApiProperty, ApiPropertyOptional, ApiSchema } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsIn, IsNotEmpty, IsOptional, IsString, ValidateIf } from 'class-validator';
import { CreateSpellListCommand } from '../../../application/cqrs/commands/create-spell-list.command.js';
import { LIST_TYPES, type ListType } from '../../../domain/value-objects/list-type.vo.js';
import { REALM_TYPES, type RealmType } from '../../../domain/value-objects/realm-type.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'The data of a new spell list.' })
export class CreateSpellListDto {
  @ApiProperty({ description: 'Name of the spell list', example: 'Fire Law' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    type: [String],
    enum: REALM_TYPES,
    description: 'Realms of the list: one, or two for the base lists of a hybrid profession. Needed unless the deprecated `realm` is sent',
    example: ['channeling'],
    required: false,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(2)
  @ArrayUnique()
  @IsIn(REALM_TYPES, { each: true })
  @ValidateIf((dto: CreateSpellListDto) => dto.realm === undefined || dto.realms !== undefined)
  realms: RealmType[] | undefined;

  @ApiProperty({ type: String, enum: REALM_TYPES, description: 'Deprecated: use `realms`', required: false, deprecated: true })
  @IsIn(REALM_TYPES)
  @IsOptional()
  realm: RealmType | undefined;

  @ApiProperty({
    type: String,
    enum: LIST_TYPES,
    description: 'Type of the spell list: a `base` list belongs to a profession',
    example: 'open',
  })
  @IsIn(LIST_TYPES)
  type: ListType;

  @ApiProperty({ type: String, description: 'Stable code of a book list (slug of its name)', required: false, example: 'fire-law' })
  @IsString()
  @IsOptional()
  code: string | null;

  @ApiProperty({ type: String, description: 'Section of the rulebook a book list comes from', required: false, example: '7.2' })
  @IsString()
  @IsOptional()
  bookSection: string | null;

  @ApiProperty({
    type: String,
    description: 'Id of the profession of a `base` list, in the Core API: needed for a base list and not allowed in the others',
    required: false,
    example: 'magician',
  })
  @IsString()
  @IsOptional()
  professionId: string | null;

  @ApiProperty({
    type: String,
    description: 'Who reads the list and its spells: everybody (`public`) or only its owner (`private`); `public` when omitted',
    required: false,
    example: 'public',
    enum: ['public', 'private'],
  })
  @IsString()
  @IsIn(['public', 'private'])
  @IsOptional()
  accessType: AccessType | undefined;

  @ApiProperty({
    type: String,
    description: 'Description of the spell list',
    required: false,
    example: 'Spells that create and control fire',
  })
  @IsString()
  @IsOptional()
  description: string | null;

  @ApiProperty({
    type: String,
    description: 'Image URL of the spell list',
    required: false,
    example: 'https://example.com/images/spell-lists/fire-law.jpg',
  })
  @IsString()
  @IsOptional()
  imageUrl: string | null;

  @ApiPropertyOptional({
    type: String,
    enum: ENTITY_SOURCES,
    description: 'Origin of the list: `system` (rulebook) is for admins only; `user` when omitted',
    example: 'user',
  })
  @IsIn(ENTITY_SOURCES)
  @IsOptional()
  entitySource?: EntitySource;

  static toCommand(dto: CreateSpellListDto, userId: string, userRoles: string[]) {
    return new CreateSpellListCommand(
      dto.name,
      dto.realms ?? (dto.realm ? [dto.realm] : []),
      dto.type,
      dto.code ?? null,
      dto.bookSection ?? null,
      dto.professionId,
      dto.accessType ?? 'public',
      dto.description,
      dto.imageUrl,
      userId,
      userRoles,
      dto.entitySource,
    );
  }
}
