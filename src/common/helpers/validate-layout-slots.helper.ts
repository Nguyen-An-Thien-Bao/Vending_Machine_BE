import { BadRequestException } from '@nestjs/common';
import { CreateLayoutSlotDto } from 'src/modules/layouts/dto/create-layout-slot.dto';

export function validateLayoutSlots(
  layoutSlots: CreateLayoutSlotDto[],
  rows: number,
  cols: number,
): void {
  // Validate layout slots count
  const expectedSlotsCount = rows * cols;
  if (layoutSlots.length !== expectedSlotsCount) {
    throw new BadRequestException(
      `Expected ${expectedSlotsCount} layout slots (rows * cols = ${rows} * ${cols}), but got ${layoutSlots.length}`
    );
  }

  // Validate and check for duplicate positions
  const positions = new Set<string>();
  for (const slot of layoutSlots) {
    // Validate position range
    if (slot.row_pos >= rows || slot.row_pos < 0) {
      throw new BadRequestException(
        `Invalid row_pos: ${slot.row_pos}. Must be between 0 and ${rows - 1}`
      );
    }
    if (slot.col_pos >= cols || slot.col_pos < 0) {
      throw new BadRequestException(
        `Invalid col_pos: ${slot.col_pos}. Must be between 0 and ${cols - 1}`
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

