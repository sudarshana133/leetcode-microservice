import { SERVICES } from '@app/libs/constants/services';
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { catchRpcException } from '../common/operators/catch-rpc-exception.operator';
import { TAGS_PATTERNS } from '@app/libs/constants/patterns';
import { Roles } from '../decorators/roles.decorator';
import { Role } from '../types/jwtPaylod.type';
import { JwtAuthGuard } from '../guards/accessToken.guard';
import { RoleGuard } from '../guards/roles.guard';
import { CreateTagDto } from '../dto/tag-dto/create-tag.dto';

@Controller('tags')
export class TagsController {
  constructor(
    @Inject(SERVICES.PROBLEM)
    private readonly tagsService: ClientProxy,
  ) {}

  @Get()
  getTags() {
    return firstValueFrom(
      this.tagsService
        .send<
          unknown,
          Record<string, never>
        >({ cmd: TAGS_PATTERNS.GET_TAGS }, {})
        .pipe(catchRpcException()),
    );
  }

  @Post()
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RoleGuard)
  createTag(@Body() createTagDto: CreateTagDto) {
    return firstValueFrom(
      this.tagsService
        .send({ cmd: TAGS_PATTERNS.CREATE_TAG }, createTagDto)
        .pipe(catchRpcException()),
    );
  }

  @Get(':slug')
  getTag(@Param('slug') slug: string) {
    return firstValueFrom(
      this.tagsService
        .send({ cmd: TAGS_PATTERNS.GET_TAG }, { slug })
        .pipe(catchRpcException()),
    );
  }

  @Delete(':slug')
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RoleGuard)
  deleteTag(@Param('slug') slug: string) {
    return firstValueFrom(
      this.tagsService
        .send({ cmd: TAGS_PATTERNS.DELETE_TAG }, { slug })
        .pipe(catchRpcException()),
    );
  }
}
