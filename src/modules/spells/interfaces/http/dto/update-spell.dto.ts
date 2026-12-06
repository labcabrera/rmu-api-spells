import { ApiProperty, ApiPropertyOptional, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsNotEmpty, IsObject, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { SpellModifiersDto } from './spell-modifiers.dto.js';
import { SpellAlchemyDto } from './spell-alchemy.dto.js';
import { UpdateSpellCommand } from '../../../application/cqrs/commands/update-spell.command.js';
import type { SpellEffect } from '../../../domain/value-objects/spell-effect.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'The fields of a spell to change: the ones that are not sent stay as they are.' })
export class UpdateSpellDto {
  @ApiPropertyOptional({ type: String, description: 'Name of the spell', example: 'Fire Bolt' })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name: string | undefined;

  @ApiPropertyOptional({ type: Number, description: 'Level of the spell', example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  level: number | undefined;

  @ApiPropertyOptional({ type: String, description: 'List the spell moves to: it must exist and be one of the lists of the user' })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  spellListId: string | undefined;

  @ApiPropertyOptional({
    description: 'Modifiers to change: the fields sent replace the stored ones (null clears one), the others stay',
    type: SpellModifiersDto,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => SpellModifiersDto)
  modifiers: SpellModifiersDto | undefined;

  @ApiPropertyOptional({ type: String, nullable: true, description: 'Id of the spell it is a variant of ("as X, but…"): null clears it' })
  @IsOptional()
  @IsString()
  basedOn: string | null | undefined;

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'object', description: 'One effect of the spell' },
    description: 'What the spell does to its targets, as in the creation: the list sent replaces every effect',
  })
  @IsOptional()
  @IsArray()
  @IsObject({ each: true })
  effects: SpellEffect[] | undefined;

  @ApiPropertyOptional({
    type: () => SpellAlchemyDto,
    nullable: true,
    description: 'Alchemy data: the object sent replaces the stored one, null clears it',
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => SpellAlchemyDto)
  alchemy?: SpellAlchemyDto | null;

  @ApiProperty({
    type: String,
    description: 'Access type of the spell; who reads a spell depends on its list',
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
    description: 'Description of the spell: an empty string or null clears it',
    example: 'A bolt of fire shot at one target',
  })
  @IsString()
  @IsOptional()
  description: string | null | undefined;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Image URL of the spell: an empty string or null clears it',
    example: 'https://example.com/images/spells/fire-bolt.jpg',
  })
  @IsString()
  @IsOptional()
  imageUrl: string | null | undefined;

  @ApiPropertyOptional({
    type: String,
    enum: ENTITY_SOURCES,
    description:
      'Origin of a spell whose list no longer exists, admin only for `system`. A spell of a list follows it: sending it is a 400 (spell-source-follows-list)',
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

  static toCommand(id: string, dto: UpdateSpellDto, user: string, roles: string[], authorization?: string) {
    return new UpdateSpellCommand(
      id,
      dto.name,
      dto.level,
      dto.modifiers ? SpellModifiersDto.toPatch(dto.modifiers) : undefined,
      dto.accessType,
      dto.description,
      dto.imageUrl,
      user,
      roles,
      dto.version,
      dto.spellListId,
      dto.basedOn,
      dto.effects,
      authorization,
      dto.entitySource,
      dto.alchemy === undefined ? undefined : SpellAlchemyDto.toEntity(dto.alchemy),
    );
  }
}
