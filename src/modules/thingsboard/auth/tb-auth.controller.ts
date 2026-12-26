import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TbAuthService } from './tb-auth.service';

@ApiTags('Thingsboard Auth')
@Controller('thingsboard/auth')
export class TbAuthController {
  constructor(private readonly tbAuthService: TbAuthService) {}
}

