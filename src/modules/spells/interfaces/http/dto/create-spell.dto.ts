import { ApiProperty, ApiPropertyOptional, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsString, IsNotEmpty, IsOptional, IsInt, IsIn, IsDefined, IsObject, Min, ValidateNested } from 'class-validator';
import type { SpellEffect } from '../../../domain/value-objects/spell-effect.vo.js';
import { CreateSpellCommand } from '../../../application/cqrs/commands/create-spell.command.js';
import SpellModifiersDto from './spell-modifiers.dto.js';
import { SpellAlchemyDto } from './spell-alchemy.dto.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'The data of a new spell.' })
export class CreateSpellDto {
  @ApiProperty({
    description: 'Id of the spell list: one of the lists of the user (or any list for an admin)',
    example: '7f3c2a9e-5b1d-4c8a-9e2f-1a6b3d4c5e7f',
  })
  @IsString()
  @IsNotEmpty()
  spellListId: string;

  @ApiProperty({ description: 'Name of the spell', example: 'Fire Bolt' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Level of the spell', example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  level: number;

  @ApiProperty({ description: 'How the spell is cast and what it reaches; what is not sent stays empty', type: SpellModifiersDto })
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => SpellModifiersDto)
  modifiers: SpellModifiersDto;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Id of the spell it is a variant of ("as X, but…"), which must exist',
    example: null,
  })
  @IsOptional()
  @IsString()
  basedOn: string | null | undefined;

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'object', description: 'One effect of the spell' },
    description:
      'What the spell does to its targets: a list of objects, each with its `kind` (attack, critical, damage, heal, condition, modifier, afflict, cure, dispel, protection, summon, movement, information, creation, illusion, transformation or narrative), `appliesTo` (self, target or area), `requiresFailedRr` and the fields of its kind',
  })
  @IsOptional()
  @IsArray()
  @IsObject({ each: true })
  effects: SpellEffect[] | undefined;

  @ApiPropertyOptional({
    type: () => SpellAlchemyDto,
    nullable: true,
    description: 'Alchemy data: how the spell is embedded in an item; null or missing if it is not alchemical',
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => SpellAlchemyDto)
  alchemy?: SpellAlchemyDto | null;

  @ApiProperty({
    type: String,
    description: 'Access type of the spell; who reads a spell depends on its list. `public` when omitted',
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
    description: 'Description of the spell',
    required: false,
    example: 'A bolt of fire shot at one target',
  })
  @IsString()
  @IsOptional()
  description: string | undefined;

  @ApiProperty({
    type: String,
    description: 'Image URL of the spell; without one it shows the image of its list',
    required: false,
    nullable: true,
    example: 'https://example.com/images/spells/fire-bolt.jpg',
  })
  @IsString()
  @IsOptional()
  imageUrl: string | null | undefined;

  @ApiPropertyOptional({
    type: String,
    enum: ENTITY_SOURCES,
    description: 'Ignored: a spell takes the origin of its list',
    example: 'user',
  })
  @IsIn(ENTITY_SOURCES)
  @IsOptional()
  entitySource?: EntitySource;

  static toCommand(dto: CreateSpellDto, user: string, roles: string[], authorization?: string) {
    return new CreateSpellCommand(
      dto.spellListId,
      dto.name,
      dto.level,
      SpellModifiersDto.toEntity(dto.modifiers),
      dto.accessType ?? 'public',
      dto.description,
      dto.imageUrl,
      user,
      roles,
      dto.basedOn ?? null,
      dto.effects ?? [],
      authorization,
      dto.entitySource,
      SpellAlchemyDto.toEntity(dto.alchemy),
    );
  }
}
