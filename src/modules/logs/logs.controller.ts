import { Controller, Get, Post, Body, Patch, Param, UseGuards, Query } from '@nestjs/common';
import { LogsService } from './logs.service';
import { CreateLogDto } from './dto/create-log.dto';
import { GetLogsQueryDto } from './dto/get-logs-query.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard, RolesPermissionsGuard, Roles, Permissions } from 'src/common';
import { ROLES } from 'src/constants';

@ApiTags('Logs')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard, RolesPermissionsGuard)
@Controller('logs')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new log entry' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions('LOG_CREATE')
  create(@Body() createLogDto: CreateLogDto) {
    return this.logsService.create(createLogDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all logs with pagination and filters' })
  @ApiQuery({ name: 'page', required: true, description: 'Page number', example: 1 })
  @ApiQuery({ name: 'itemPerPage', required: true, description: 'Number of items per page', example: 10 })
  @ApiQuery({ name: 'textSearch', required: false, description: 'Search text in description field' })
  @ApiQuery({ name: 'created_by', required: false, description: 'Filter by user who created the log' })
  @ApiQuery({ name: 'start', required: false, description: 'Start date for filtering (ISO format)', example: '2026-01-01T00:00:00Z' })
  @ApiQuery({ name: 'end', required: false, description: 'End date for filtering (ISO format)', example: '2026-02-31T23:59:59Z' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions('LOG_READ')
  findAll(@Query() queryDto: GetLogsQueryDto) {
    return this.logsService.findAll(queryDto);
  }

  // @Get(':id')
  // @ApiOperation({ summary: 'Get a log by ID' })
  // findOne(@Param('id') id: string) {
  //   return this.logsService.findOne(id);
  // }

}
