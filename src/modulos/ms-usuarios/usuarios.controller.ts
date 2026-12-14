import {
  Body,
  Controller,
  Get,
  HttpException,
  Inject,
  Param,
  Post,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

import {
  CreateUsuarioDto,
  MS_USUARIOS
} from '@apirestaurante/contracts';
import { enviarRpc } from '../../observability/rpc-tracing';



@Controller('usuarios')
export class UsuariosController {
  constructor(
    @Inject(MS_USUARIOS.NAME)
    private readonly usuariosClient: ClientProxy,
  ) {}

  @Get('seed')
  load(){
    console.log('ms-gateway: seed users');
    return this.usuariosClient.send({cmd: MS_USUARIOS.PATTERNS.Seed.LOAD}, {})
  }
  @Get()
  findAll(): any {
    console.log('ms-gateway: list users');
    return this.usuariosClient.send({cmd: MS_USUARIOS.PATTERNS.Usuario.LISTAR }, {}); //envia
  }

  @Get(':username')
  findUser(@Param('username') username: string): any {
    console.log('ms-gateway: get user detail for username:', username);
    return this.usuariosClient.send({ cmd: MS_USUARIOS.PATTERNS.Usuario.OBTENER } , { username }); //envia
  }
  // @Post()
  // crearUsuario(@Body() createusuarioDto: CreateUsuarioDto) {
  //   console.log("GW - crearUsuario: ", createusuarioDto)
  //   return this.usuariosClient.send({ cmd: MS_USUARIOS.PATTERNS.Usuario.CREAR }, createusuarioDto)
  // }

  @Post()
  async create(@Body() dto: CreateUsuarioDto) {
    const cmd = MS_USUARIOS.PATTERNS.Usuario.CREAR.cmd;
    console.log(cmd)
    const usuarioDB = await enviarRpc<CreateUsuarioDto, unknown>(
            this.usuariosClient,
            cmd,
            dto,
        );
    return usuarioDB;
  }
}