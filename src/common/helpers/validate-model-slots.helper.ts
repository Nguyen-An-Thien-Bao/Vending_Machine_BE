import { BadRequestException } from '@nestjs/common';
import { CreateModelSlotDto } from 'src/modules/models/dto/create-model-slot.dto';

export function validateModelSlots(
  modelSlots: CreateModelSlotDto[],
  row: number,
  col: number,
): void {
  // Validate model slots count
  const expectedSlotsCount = row * col;
  if (modelSlots.length !== expectedSlotsCount) {
    throw new BadRequestException(
      `Expected ${expectedSlotsCount} model slots (row * col = ${row} * ${col}), but got ${modelSlots.length}`
    );
  }

  // Validate and check for duplicate positions
  const positions = new Set<string>();
  for (const slot of modelSlots) {
    // Validate position range
    if (slot.row_pos >= row || slot.row_pos < 0) {
      throw new BadRequestException(
        `Invalid row_pos: ${slot.row_pos}. Must be between 0 and ${row - 1}`
      );
    }
    if (slot.col_pos >= col || slot.col_pos < 0) {
      throw new BadRequestException(
        `Invalid col_pos: ${slot.col_pos}. Must be between 0 and ${col - 1}`
      );
    }

    // Check for duplicate positions
    const positionKey = `${slot.row_pos}-${slot.col_pos}`;
    if (positions.has(positionKey)) {
      throw new BadRequestException(
        `Duplicate position found: row_pos=${slot.row_pos}, col_pos=${slot.col_pos}`
      );
    }
    positions.add(positionKey);
  }
}

