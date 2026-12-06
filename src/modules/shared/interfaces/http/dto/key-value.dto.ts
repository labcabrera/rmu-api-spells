import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { KeyValue } from '../../../domain/entities/key-value.js';

@ApiSchema({ description: 'A value by its key.' })
export class KeyValueDto {
  @ApiProperty({ description: 'Key code', example: 'foo' })
  key: string;

  @ApiProperty({ description: 'Value', example: 0 })
  value: number;

  static fromEntity(entity: KeyValue): KeyValueDto {
    const dto = new KeyValueDto();
    dto.key = entity.key;
    dto.value = entity.value;
    return dto;
  }
}
