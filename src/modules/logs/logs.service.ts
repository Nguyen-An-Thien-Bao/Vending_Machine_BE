import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateLogDto } from './dto/create-log.dto';
import { GetLogsQueryDto } from './dto/get-logs-query.dto';
import { Log } from 'src/db/entities/log.entity';
import { PaginatedResponse } from '../../common/types/paginated-response.type';

@Injectable()
export class LogsService {
  constructor(
    @InjectRepository(Log)
    private readonly logRepository: Repository<Log>,
  ) {}

  async create(createLogDto: CreateLogDto): Promise<Log> {
    const log = this.logRepository.create(createLogDto);
    return await this.logRepository.save(log);
  }

  async findAll(queryDto: GetLogsQueryDto): Promise<PaginatedResponse<Log>> {
    const { page, itemPerPage, textSearch, created_by, start, end, orderBy = 'DESC', orderAt = 'created_at' } = queryDto;

    // Build query
    const queryBuilder = this.logRepository.createQueryBuilder('log');

    // Filter by textSearch (description)
    if (textSearch) {
      queryBuilder.andWhere('log.description ILIKE :textSearch', {
        textSearch: `%${textSearch}%`,
      });
    }

    // Filter by created_by
    if (created_by) {
      queryBuilder.andWhere('log.created_by = :created_by', { created_by });
    }

    // Filter by date range (start)
    if (start) {
      queryBuilder.andWhere('log.created_at >= :start', { start });
    }

    // Filter by date range (end)
    if (end) {
      queryBuilder.andWhere('log.created_at <= :end', { end });
    }

    // Order by orderAt field with orderBy direction (default: created_at DESC)
    queryBuilder.orderBy(`log.${orderAt}`, orderBy);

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

  async findOne(id: string): Promise<Log> {
    const log = await this.logRepository.findOne({
      where: { id },
    });

    if (!log) {
      throw new NotFoundException(`Log with ID "${id}" not found`);
    }

    return log;
  }

}
