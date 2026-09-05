import { HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTagDto } from '../dto/create-tag.dto';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class TagsService {
  constructor(private readonly prisma: PrismaService) {}

  async getTags() {
    return this.prisma.tag.findMany({
      orderBy: {
        name: 'desc',
      },
    });
  }

  async createTag(createTagDto: CreateTagDto) {
    const { slug, name } = createTagDto;
    const foundTag = await this.prisma.tag.findFirst({
      where: {
        OR: [{ slug }, { name }],
      },
    });
    if (foundTag) {
      throw new RpcException({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Name or slug already exists',
      });
    }
    return this.prisma.tag.create({
      data: createTagDto,
    });
  }

  async getTag(slug: string) {
    const foundTag = await this.prisma.tag.findUnique({
      where: {
        slug,
      },
    });
    if (!foundTag) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Tag not found',
      });
    }
    return foundTag;
  }

  async deleteTag(slug: string) {
    const foundTag = await this.prisma.tag.findUnique({
      where: {
        slug,
      },
    });
    if (!foundTag) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Tag not found',
      });
    }
    await this.prisma.tag.delete({
      where: {
        slug,
      },
    });
    return {
      message: 'Tag deleted successfully!',
    };
  }
}
