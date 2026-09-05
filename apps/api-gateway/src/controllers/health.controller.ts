import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get('live')
  checkLive() {
    return {
      status: 'ok',
    };
  }

  @Get('ready')
  checkReady() {
    return {
      status: 'ok',
    };
  }
}
