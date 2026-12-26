import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from 'src/db/entities/role.entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

  ) {}


  /**
   * Get all roles
   */
  async findAll(): Promise<Role[]> {
    return this.roleRepository.find({
      order: { role_code: 'ASC' },
    });
  }
}

