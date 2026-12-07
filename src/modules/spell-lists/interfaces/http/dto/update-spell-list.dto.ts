import { ApiProperty, ApiPropertyOptional, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { UpdateSpellListCommand } from '../../../application/cqrs/commands/update-spell-list.command.js';
import { LIST_TYPES, type ListType } from '../../../domain/value-objects/list-type.vo.js';
import { REALM_TYPES, type RealmType } from '../../../domain/value-objects/realm-type.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'The fields of a spell list to change: the ones that are not sent stay as they are.' })
export class UpdateSpellListDto {
  @ApiPropertyOptional({ type: String, description: 'Name of the spell list', example: 'Fire Law' })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name: string | undefined;

  @ApiPropertyOptional({
    type: [String],
    enum: REALM_TYPES,
    description: 'Realms of the list: one, or two for a hybrid profession',
    example: ['channeling'],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(2)
  @ArrayUnique()
  @IsIn(REALM_TYPES, { each: true })
  @IsOptional()
  realms: RealmType[] | undefined;

  @ApiPropertyOptional({ type: String, enum: REALM_TYPES, description: 'Deprecated: use `realms`', deprecated: true })
  @IsIn(REALM_TYPES)
  @IsOptional()
  realm: RealmType | undefined;

  @ApiPropertyOptional({ type: String, nullable: true, description: 'Code of a book list: an empty string or null clears it' })
  @IsString()
  @IsOptional()
  code: string | null | undefined;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Section of the rulebook a book list comes from: an empty string or null clears it',
  })
  @IsString()
  @IsOptional()
  bookSection: string | null | undefined;

  @ApiPropertyOptional({
    type: String,
    enum: LIST_TYPES,
    description: 'Type of the spell list: a `base` list belongs to a profession',
    example: 'open',
  })
  @IsIn(LIST_TYPES)
  @IsOptional()
  type: ListType | undefined;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Profession id of a base list: an empty string or null clears it',
    example: 'magician',
  })
  @IsString()
  @IsOptional()
  professionId: string | null | undefined;

  @ApiProperty({
    type: String,
    description: 'Who reads the list and its spells: everybody (`public`) or only its owner (`private`)',
    required: false,
    example: 'public',
    enum: ['public', 'private'],
  })
  @IsString()
  @IsIn(['public', 'private'])
  @IsOptional()
  accessType: AccessType | undefined;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Description of the spell list: an empty string or null clears it',
    example: 'Spells that create and control fire',
  })
  @IsString()
  @IsOptional()
  description: string | null | undefined;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Image URL of the spell list: an empty string or null clears it',
    example: 'https://example.com/images/spell-lists/fire-law.jpg',
  })
  @IsString()
  @IsOptional()
  imageUrl: string | null | undefined;

  @ApiPropertyOptional({
    type: String,
    enum: ENTITY_SOURCES,
    description: 'Origin of the list: only an admin changes it, and its spells follow; the owner does not change',
    example: 'user',
  })
  @IsIn(ENTITY_SOURCES)
  @IsOptional()
  entitySource?: EntitySource;

  @ApiPropertyOptional({
    description: 'Version the client read; when the stored one is different the answer is 409 `version-conflict`',
    example: 3,
  })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  version?: number;

  static toCommand(id: string, dto: UpdateSpellListDto, userId: string, userRoles: string[]) {
    return new UpdateSpellListCommand(
      id,
      dto.name,
      dto.realms ?? (dto.realm ? [dto.realm] : undefined),
      dto.type,
      dto.code,
      dto.bookSection,
      dto.professionId,
      dto.accessType,
      dto.description,
      dto.imageUrl,
      userId,
      userRoles,
      dto.version,
      dto.entitySource,
    );
  }
}
