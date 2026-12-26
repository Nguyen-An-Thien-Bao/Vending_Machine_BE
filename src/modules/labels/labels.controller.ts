import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Req, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { LabelsService } from './labels.service';
import { CreateLabelDto } from './dto/create-label.dto';
import { UpdateLabelDto } from './dto/update-label.dto';
import { GetLabelsQueryDto } from './dto/get-labels-query.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { RequestUser } from 'src/common/types/request-user.type';
import { Label } from 'src/db/entities/label.entity';
import { PaginatedResponse } from 'src/common/types/paginated-response.type';

@ApiTags('Labels')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('labels')
export class LabelsController {
  constructor(private readonly labelsService: LabelsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new label' })
  async create(@Body() createLabelDto: CreateLabelDto, @Req() request: Request) : Promise<Label> {
    // Get created_by from JWT token payload (sub field)
    const user = request.user as RequestUser;
    const createdBy = user?.payload?.sub;
    
    if (!createdBy) {
      throw new UnauthorizedException('Unable to get user information');
    }

    return this.labelsService.create(createLabelDto, createdBy);
  }

  @Get()
  @ApiOperation({ summary: 'Get all labels with pagination and filters' })
  @ApiQuery({ name: 'page', required: true, description: 'Page number', example: 1 })
  @ApiQuery({ name: 'itemPerPage', required: true, description: 'Number of items per page', example: 10 })
  @ApiQuery({ name: 'textSearch', required: false, description: 'Search text in name field' })
  @ApiQuery({ name: 'created_by', required: false, description: 'Filter by user who created the label' })
  async findAll(@Query() queryDto: GetLabelsQueryDto) : Promise<PaginatedResponse<Label>> {
    return this.labelsService.findAll(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a label by ID' })
  findOne(@Param('id') id: string) {
    return this.labelsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a label' })
  async update(@Param('id') id: string, @Body() updateLabelDto: UpdateLabelDto) : Promise<Label> {
    return this.labelsService.update(id, updateLabelDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a label' })
  async remove(@Param('id') id: string) : Promise<void> {
    return this.labelsService.remove(id);
  }
}
