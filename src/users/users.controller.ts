import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Request,
  Patch,
  Param,
} from '@nestjs/common';


import { UsersService } from './users.service';
import { RegisterDto } from './register.dto';
import { LoginDto } from './login.dto';
import { UpdateRoleDto } from './update-role.dto';

import { JwtAuthGuard } from './jwt-auth.guard';
import { Roles } from './roles.decorator';
import { RolesGuard } from './roles.guard';

import { Delete } from '@nestjs/common';
import { ApiOperation, ApiBearerAuth, ApiTags } from '@nestjs/swagger'

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  async register(@Body() body: RegisterDto) {
    return this.usersService.register(body.name, body.email, body.password);
  }

  @Post('login')
  async login(@Body() body: LoginDto) {
    return this.usersService.login(body.email, body.password);
  }

  // ✅ Any logged-in user
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getProfile(@Request() req) {
    return {
      userId: req.user.userId,
      email: req.user.email,
      role: req.user.role,
    };
  }

  // ✅ Admin only test
  @Get('admin-test')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  adminTest(@Request() req) {
    return {
      message: 'Admin Access ✅',
      user: req.user,
    };
  }

  // ✅ Admin: list all users
  @Get('all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  getAllUsers() {
    return this.usersService.findAllUsers();
  }

  // ✅ Admin: change role
  @Patch(':id/role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  changeRole(@Param('id') id: number, @Body() body: UpdateRoleDto) {
    return this.usersService.updateUserRole(id, body.role);
  }
// Delete user (admin only)
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()  
  @ApiOperation({ summary: 'Admin deletes a user' })
  deleteUser(@Param('id') id: number) {
    return this.usersService.deleteUser(id);
}
}