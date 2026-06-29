import { TAGS_PATTERNS } from '@app/libs/constants/patterns';
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { TagsService } from './tags.service';
import { CreateTagDto } from 'apps/api-gateway/src/dto/tag-dto/create-tag.dto';

@Controller()
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @MessagePattern({ cmd: TAGS_PATTERNS.GET_TAGS })
  async getTags() {
    return this.tagsService.getTags();
  }

  @MessagePattern({ cmd: TAGS_PATTERNS.CREATE_TAG })
  async createTag(@Payload() createTagDto: CreateTagDto) {
    return this.tagsService.createTag(createTagDto);
  }

  @MessagePattern({ cmd: TAGS_PATTERNS.GET_TAG })
  async getTag(@Payload() data: { slug: string }) {
    const { slug } = data;
    return this.tagsService.getTag(slug);
  }

  @MessagePattern({ cmd: TAGS_PATTERNS.DELETE_TAG })
  async deleteTag(@Payload() data: { slug: string }) {
    const { slug } = data;
    return this.tagsService.deleteTag(slug);
  }
}
