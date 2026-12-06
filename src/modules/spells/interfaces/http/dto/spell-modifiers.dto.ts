import { ApiPropertyOptional, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Matches, Min, ValidateNested } from 'class-validator';
import { SpellModifiers } from '../../../domain/value-objects/spell-modifiers.vo.js';
import { SPELL_TYPES, type SpellType } from '../../../domain/value-objects/spell-type.vo.js';
import { SPELL_SUBTYPES, type SpellSubtype } from '../../../domain/value-objects/spell-subtype.vo.js';
import { SpellAreaDto } from './spell-area.dto.js';
import { SpellDurationDto } from './spell-duration.dto.js';
import { SpellRangeDto } from './spell-range.dto.js';
import { SpellResistanceDto } from './spell-resistance.dto.js';

/**
 * How a spell is cast and what it reaches (spec 028). Every field is optional. In a PATCH, a field that is sent
 * replaces the stored one (null clears it) and the others stay.
 */
@ApiSchema({
  description: 'How a spell is cast and what it reaches: type, cost, range, area, duration and resistance roll. Every field is optional.',
})
export class SpellModifiersDto {
  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Type code of the spell: the letter of its type (E, F, I, U or A) and, optionally, the one of its subtype (b, d, m or s)',
    example: 'Fm',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[EFIUA][bdms]?$/)
  typeCode: string | null;

  @ApiPropertyOptional({ type: String, enum: SPELL_TYPES, nullable: true, description: 'Type of the spell', example: 'elemental' })
  @IsOptional()
  @IsIn(SPELL_TYPES)
  type: SpellType | null;

  @ApiPropertyOptional({ type: String, enum: SPELL_SUBTYPES, nullable: true, description: 'Subtype of the spell', example: 'ball' })
  @IsOptional()
  @IsIn(SPELL_SUBTYPES)
  subtype: SpellSubtype | null;

  @ApiPropertyOptional({ type: Boolean, description: 'Instantaneous spell', example: false })
  @IsOptional()
  @IsBoolean()
  instant: boolean | undefined;

  @ApiPropertyOptional({
    type: Number,
    nullable: true,
    description: 'Power points it costs: null is the level of the spell, 0 for the spells that cost none',
    example: null,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  powerPoints: number | null;

  @ApiPropertyOptional({ type: String, nullable: true, description: 'Name of the set of spells it is cast together with', example: null })
  @IsOptional()
  @IsString()
  setGroup: string | null;

  @ApiPropertyOptional({ type: SpellRangeDto, nullable: true, description: 'Range of the spell' })
  @IsOptional()
  @ValidateNested()
  @Type(() => SpellRangeDto)
  range: SpellRangeDto | null;

  @ApiPropertyOptional({ type: SpellAreaDto, nullable: true, description: 'Area of effect of the spell' })
  @IsOptional()
  @ValidateNested()
  @Type(() => SpellAreaDto)
  area: SpellAreaDto | null;

  @ApiPropertyOptional({ type: SpellDurationDto, nullable: true, description: 'Duration of the spell' })
  @IsOptional()
  @ValidateNested()
  @Type(() => SpellDurationDto)
  duration: SpellDurationDto | null;

  @ApiPropertyOptional({ type: SpellResistanceDto, nullable: true, description: 'Resistance roll of the target' })
  @IsOptional()
  @ValidateNested()
  @Type(() => SpellResistanceDto)
  resistance: SpellResistanceDto | null;

  static fromEntity(entity: SpellModifiers): SpellModifiersDto {
    const dto = new SpellModifiersDto();
    dto.typeCode = entity.typeCode;
    dto.type = entity.type;
    dto.subtype = entity.subtype;
    dto.instant = entity.instant;
    dto.powerPoints = entity.powerPoints;
    dto.setGroup = entity.setGroup;
    dto.range = entity.range ? SpellRangeDto.fromEntity(entity.range) : null;
    dto.area = entity.area ? SpellAreaDto.fromEntity(entity.area) : null;
    dto.duration = entity.duration ? SpellDurationDto.fromEntity(entity.duration) : null;
    dto.resistance = entity.resistance ? SpellResistanceDto.fromEntity(entity.resistance) : null;
    return dto;
  }

  /** The modifiers of a new spell: what is not sent is empty. */
  static toEntity(dto: SpellModifiersDto): SpellModifiers {
    return SpellModifiers.empty().merge(SpellModifiersDto.toPatch(dto));
  }

  /** Only the fields that were sent: null clears a field, a missing one keeps it. */
  static toPatch(dto: SpellModifiersDto): Partial<SpellModifiers> {
    const sent = Object.fromEntries(Object.entries(dto).filter(([, value]) => value !== undefined));
    // The nested objects become value objects through fromPlain, which fills their defaults.
    const built = SpellModifiers.fromPlain(sent) as unknown as Record<string, unknown>;
    return Object.fromEntries(Object.keys(sent).map(key => [key, built[key]]));
  }
}

export default SpellModifiersDto;
