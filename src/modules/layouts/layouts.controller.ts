import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, UnauthorizedException, Query } from '@nestjs/common';
import type { Request } from 'express';
import { LayoutsService } from './layouts.service';
import { CreateLayoutDto } from './dto/create-layout.dto';
import { UpdateLayoutDto } from './dto/update-layout.dto';
import { GetLayoutsQueryDto } from './dto/get-layouts-query.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard, RolesPermissionsGuard, Roles, Permissions } from 'src/common';
import { RequestUser } from 'src/common/types/request-user.type';
import { PERMISSIONS, ROLES } from 'src/constants';
import { Layout } from 'src/db/entities/layout.entity';
import { PaginatedResponse } from 'src/common/types/paginated-response.type';
import { LayoutStatus } from 'src/db/entities/layout.entity';

@ApiTags('Layouts')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard, RolesPermissionsGuard)
@Controller('layouts')
export class LayoutsController {
  constructor(private readonly layoutsService: LayoutsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new layout' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.LAYOUT_CREATE)
  async create(@Body() createLayoutDto: CreateLayoutDto, @Req() request: Request) : Promise<Layout> {
    // Get created_by from JWT token payload (sub field)
    const user = request.user as RequestUser;
    const createdBy = user?.payload?.sub;
    
    if (!createdBy) {
      throw new UnauthorizedException('Unable to get user information');
    }

    return this.layoutsService.create(createLayoutDto, createdBy);
  }

  @Get()
  @ApiOperation({ summary: 'Get all layouts with pagination and filters' })
  @ApiQuery({ name: 'page', required: true, description: 'Page number', example: 1 })
  @ApiQuery({ name: 'itemPerPage', required: true, description: 'Number of items per page', example: 10 })
  @ApiQuery({ name: 'textSearch', required: false, description: 'Search text in name field' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by layout status', enum: LayoutStatus })
  @ApiQuery({ name: 'model_used', required: false, description: 'Filter by model ID being used' })
  async findAll(@Query() queryDto: GetLayoutsQueryDto) : Promise<PaginatedResponse<Layout>> {
    return this.layoutsService.findAll(queryDto);
  }

  @Get('model-used/:modelId')
  @ApiOperation({ summary: 'Get layouts by model ID with pagination' })
  @ApiQuery({ name: 'page', required: true, description: 'Page number', example: 1 })
  @ApiQuery({ name: 'itemPerPage', required: true, description: 'Number of items per page', example: 10 })
  @ApiQuery({ name: 'textSearch', required: false, description: 'Search text in name field' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by layout status', enum: LayoutStatus })
  @ApiQuery({ name: 'orderBy', required: false, description: 'Order direction', enum: ['ASC', 'DESC'] })
  @ApiQuery({ name: 'orderAt', required: false, description: 'Field to order by' })
  async findByModelId(
    @Param('modelId') modelId: string,
    @Query() queryDto: Omit<GetLayoutsQueryDto, 'model_used'>,
  ): Promise<PaginatedResponse<Layout>> {
    return this.layoutsService.findAll({
      ...queryDto,
      model_used: modelId,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a layout by ID' })
  async findOne(@Param('id') id: string) : Promise<Layout> {
    return this.layoutsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a layout' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.LAYOUT_UPDATE)
  async update(@Param('id') id: string, @Body() updateLayoutDto: UpdateLayoutDto, @Req() request: Request) : Promise<Layout> {
    // Get current user from JWT token payload (sub field)
    const user = request.user as RequestUser;
    const currentUser = user?.payload?.sub;
    
    if (!currentUser) {
      
      throw new UnauthorizedException('Unable to get user information');
    }

    return this.layoutsService.update(id, updateLayoutDto, currentUser);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a layout' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.LAYOUT_DELETE)
  async remove(@Param('id') id: string) : Promise<void> {
    return this.layoutsService.remove(id);
  }

  @Post(':id/publish')
  @ApiOperation({ summary: 'Publish a layout' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.LAYOUT_UPDATE)
  async publish(@Param('id') id: string) : Promise<Layout> {
    return this.layoutsService.publish(id);
  }

  @Post(':id/unpublish')
  @ApiOperation({ summary: 'Unpublish a layout (change status from publish to draft)' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.LAYOUT_UPDATE)
  async unpublish(@Param('id') id: string) : Promise<Layout> {
    return this.layoutsService.unpublish(id);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate a layout' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.LAYOUT_CREATE)
  async duplicate(@Param('id') id: string, @Req() request: Request) : Promise<Layout>  {
    // Get created_by from JWT token payload (sub field)
    const user = request.user as RequestUser;
    const createdBy = user?.payload?.sub;
    
    if (!createdBy) {
      throw new UnauthorizedException('Unable to get user information');
    }

    return this.layoutsService.duplicate(id, createdBy);
  }
}
