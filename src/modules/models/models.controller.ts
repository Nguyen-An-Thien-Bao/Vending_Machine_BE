import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, UnauthorizedException, Query } from '@nestjs/common';
import type { Request } from 'express';
import { ModelsService } from './models.service';
import { CreateModelDto } from './dto/create-model.dto';
import { UpdateModelDto } from './dto/update-model.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard, RolesPermissionsGuard, Roles, Permissions } from 'src/common';
import { RequestUser } from 'src/common/types/request-user.type';
import { PERMISSIONS, ROLES } from 'src/constants';
import { GetModelsQueryDto } from './dto/get-models-query.dto';
import { GetActiveModelsQueryDto } from './dto/get-active-models-query.dto';
import { PaginatedResponse } from 'src/common/types/paginated-response.type';
import { Model } from 'src/db/entities/model.entity';

@ApiTags('Models')
@ApiBearerAuth('access_token')
@UseGuards(JwtAuthGuard, RolesPermissionsGuard)
@Controller('models')
export class ModelsController {
  constructor(private readonly modelsService: ModelsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new model' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.MODEL_CREATE)
  async create(@Body() createModelDto: CreateModelDto, @Req() request: Request) : Promise<Model> {
    // Get created_by from JWT token payload (sub field)
    const user = request.user as RequestUser;
    const createdBy = user?.payload?.sub;
    
    if (!createdBy) {
      throw new UnauthorizedException('Unable to get user information');
    }

    return this.modelsService.create(createModelDto, createdBy);
  }

  @Get()
  @ApiOperation({ summary: 'Get models paginated' })
  async findAll(@Query() queryDto: GetModelsQueryDto) : Promise<PaginatedResponse<Model>> {
    return this.modelsService.findAll(queryDto);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get active models with cursor-based pagination' })
  async findActive(@Query() queryDto: GetActiveModelsQueryDto) {
    return this.modelsService.findActive(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a model by ID' })
  async findOne(@Param('id') id: string) : Promise<Model> {
    return this.modelsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a model' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.MODEL_UPDATE)
  async update(@Param('id') id: string, @Body() updateModelDto: UpdateModelDto, @Req() request: Request) : Promise<Model> {
    // Get current user from JWT token payload (sub field)
    const user = request.user as RequestUser;
    const currentUser = user?.payload?.sub;
    
    if (!currentUser) {
      throw new UnauthorizedException('Unable to get user information');
    }

    return this.modelsService.update(id, updateModelDto, currentUser);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a model' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.MODEL_DELETE)
  async remove(@Param('id') id: string) : Promise<void> {
    return this.modelsService.remove(id);
  }

  @Post(':id/publish')
  @ApiOperation({ summary: 'Publish a model' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.MODEL_UPDATE)
  async publish(@Param('id') id: string) : Promise<Model> {
    return this.modelsService.publish(id);
  }

  @Post(':id/unpublish')
  @ApiOperation({ summary: 'Unpublish a model' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.MODEL_UPDATE)
  async unpublish(@Param('id') id: string) : Promise<Model> {
    return this.modelsService.unpublish(id);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate a model' })
  @Roles(ROLES.HHGADMIN, ROLES.CUSTOMER_ADMIN, ROLES.OPERATOR_ADMIN)
  @Permissions(PERMISSIONS.MODEL_CREATE)
  async duplicate(@Param('id') id: string, @Req() request: Request) : Promise<Model> {
    const user = request.user as RequestUser;
    const createdBy = user?.payload?.sub;
    
    if (!createdBy) {
      throw new UnauthorizedException('Unable to get user information');
    }

    return this.modelsService.duplicate(id, createdBy);
  }
}
