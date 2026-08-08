import { Controller, Get } from '@nestjs/common';

@Controller('shutdown-test')
export class ShutDownTestController {
  @Get('slow')
  async slow() {
    await new Promise((resolve) => setTimeout(resolve, 20_000));

    return {
      message: 'Slow request completed successfully',
      instanceId: process.env.INSTANCE_ID,
    };
  }
}
