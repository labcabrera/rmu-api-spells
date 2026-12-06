import { ApiProperty, ApiPropertyOptional, ApiSchema } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { SPELL_AREA_KINDS, SPELL_TARGET_TYPES, SpellArea, type SpellAreaKind } from '../../../domain/value-objects/spell-area.vo.js';

/** Area of effect of a spell (spec 028): replaces the target. Distances are in feet. */
@ApiSchema({ description: 'Area of effect of a spell: what or how much it reaches. Distances are in feet.' })
export class SpellAreaDto {
  @ApiProperty({
    type: String,
    enum: SPELL_AREA_KINDS,
    description: 'Kind of area: the caster, a number of targets, a radius, a volume, an object, or one that varies',
    example: 'targets',
  })
  @IsIn(SPELL_AREA_KINDS)
  kind: SpellAreaKind;

  @ApiPropertyOptional({ type: Number, nullable: true, description: 'Number of targets', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(0)
  count: number | null;

  @ApiPropertyOptional({ type: Boolean, description: 'The count or the radius is per level of the caster', example: false })
  @IsOptional()
  @IsBoolean()
  perLevel: boolean | undefined;

  @ApiPropertyOptional({ type: Number, nullable: true, description: 'Radius in feet', example: null })
  @IsOptional()
  @IsInt()
  @Min(0)
  radius: number | null;

  @ApiPropertyOptional({ type: String, nullable: true, description: 'Volumes and compound measures, as text', example: null })
  @IsOptional()
  @IsString()
  dimensions: string | null;

  @ApiPropertyOptional({ type: [String], description: 'Kinds of target, from the list of target types', example: ['person'] })
  @IsOptional()
  @IsArray()
  @IsIn(SPELL_TARGET_TYPES, { each: true })
  targetTypes: string[] | undefined;

  @ApiPropertyOptional({ type: String, nullable: true, description: 'The area as free text', example: '1 target' })
  @IsOptional()
  @IsString()
  raw: string | null;

  static fromEntity(entity: SpellArea): SpellAreaDto {
    return Object.assign(new SpellAreaDto(), entity);
  }
}
