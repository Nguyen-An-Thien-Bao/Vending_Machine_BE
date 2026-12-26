import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateLabelDto } from './dto/create-label.dto';
import { UpdateLabelDto } from './dto/update-label.dto';
import { GetLabelsQueryDto } from './dto/get-labels-query.dto';
import { Label } from 'src/db/entities/label.entity';
import { PaginatedResponse } from '../../common/types/paginated-response.type';

@Injectable()
export class LabelsService {
  constructor(
    @InjectRepository(Label)
    private readonly labelRepository: Repository<Label>,
  ) {}

  async create(createLabelDto: CreateLabelDto, createdBy: string): Promise<Label> {
    const label = this.labelRepository.create({
      ...createLabelDto,
      created_by: createdBy,
    });
    return await this.labelRepository.save(label);
  }

  async findAll(queryDto: GetLabelsQueryDto): Promise<PaginatedResponse<Label>> {
    const { page, itemPerPage, textSearch, created_by, orderBy = 'DESC', orderAt = 'created_at' } = queryDto;

    // Build query
    const queryBuilder = this.labelRepository.createQueryBuilder('label');

    // Filter by textSearch (name)
    if (textSearch) {
      queryBuilder.andWhere('label.name ILIKE :textSearch', {
        textSearch: `%${textSearch}%`,
      });
    }

    // Filter by created_by
    if (created_by) {
      queryBuilder.andWhere('label.created_by = :created_by', { created_by });
    }

    // Order by orderAt field with orderBy direction (default: created_at DESC)
    queryBuilder.orderBy(`label.${orderAt}`, orderBy);

    // Calculate skip
    const skip = (page - 1) * itemPerPage;

    // Get total count
    const totalItems = await queryBuilder.getCount();

    // Get paginated data
    const data = await queryBuilder.skip(skip).take(itemPerPage).getMany();

    // Calculate total pages
    const totalPages = Math.ceil(totalItems / itemPerPage);

    return {
      data,
      meta: {
        page,
        itemPerPage,
        totalItems,
        totalPages,
      },
    };
  }

  async findOne(id: string): Promise<Label> {
    const label = await this.labelRepository.findOne({
      where: { id },
      relations: ['layoutSlotMappings'],
    });

    if (!label) {
      throw new NotFoundException(`Label with ID "${id}" not found`);
    }

    return label;
  }

  async update(id: string, updateLabelDto: UpdateLabelDto): Promise<Label> {
    const label = await this.findOne(id);
    
    Object.assign(label, updateLabelDto);
    
    return await this.labelRepository.save(label);
  }

  async remove(id: string): Promise<void> {
    const label = await this.findOne(id);
    await this.labelRepository.softRemove(label);
  }
}
