import { ApiProperty, ApiSchema, getSchemaPath } from '@nestjs/swagger';
import {
  ALCHEMY_FAILURE_TABLES,
  ALCHEMY_TABLES_ID,
  type AlchemyFailureTable,
  type AlchemyTables,
  type PowerLevel,
  SERENDIPITY_KINDS,
  type Serendipity,
} from '../../../domain/value-objects/alchemy-tables.vo.js';

@ApiSchema({ description: 'One row of an alchemical failure table: the result for a range of the failure roll.' })
export class AlchemyFailureRowDto {
  @ApiProperty({ example: 1, description: 'Lowest failure roll of the row' })
  min: number;

  @ApiProperty({ type: Number, nullable: true, example: 10, description: 'Highest failure roll of the row; null has no limit' })
  max: number | null;

  @ApiProperty({ description: 'Result of the row', example: 'The item is lost' })
  text: string;

  @ApiProperty({ type: String, enum: SERENDIPITY_KINDS, required: false, description: 'A lucky result of the row, minor or major' })
  serendipity?: Serendipity;
}

@ApiSchema({ description: 'Multiplier of the cost of an enchanted item, by its power level.' })
export class PowerLevelsDto implements Record<PowerLevel, number> {
  @ApiProperty({ example: 1, description: 'Multiplier of an average item' })
  average: number;

  @ApiProperty({ example: 1, description: 'Multiplier of a superior item' })
  superior: number;

  @ApiProperty({ example: 1, description: 'Multiplier of a heroic item' })
  heroic: number;

  @ApiProperty({ example: 1, description: 'Multiplier of a legendary item' })
  legendary: number;

  @ApiProperty({ example: 1, description: 'Multiplier of an epic item' })
  epic: number;
}

@ApiSchema({ description: 'The alchemy tables: the failure tables of the alchemical spells and the cost multipliers of the power levels.' })
export class AlchemyTablesDto {
  @ApiProperty({ type: String, enum: [ALCHEMY_TABLES_ID], example: ALCHEMY_TABLES_ID, description: 'Fixed id of the tables' })
  id: typeof ALCHEMY_TABLES_ID;

  // A map and not a class: the keys are the codes of the tables, in kebab-case.
  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'array', items: { $ref: getSchemaPath(AlchemyFailureRowDto) } },
    description: `The ten failure tables by their code (${ALCHEMY_FAILURE_TABLES.join(', ')}), each with its rows sorted by min`,
  })
  failureTables: Record<AlchemyFailureTable, AlchemyFailureRowDto[]>;

  @ApiProperty({ type: PowerLevelsDto, description: 'Multiplier of the cost in the market value, by power level' })
  powerLevels: PowerLevelsDto;

  @ApiProperty({ example: 1, description: 'Version of the tables, which changes when they are imported again' })
  version: number;

  static fromEntity(entity: AlchemyTables): AlchemyTablesDto {
    return Object.assign(new AlchemyTablesDto(), entity);
  }
}
