import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';

@Controller('categories')
export class CategoryController {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  @Get()
  async findAll(): Promise<Category[]> {
    return this.categoryRepository.find();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<Category | null> {
    return this.categoryRepository.findOne({ where: { id } });
  }

  @Post()
  async create(@Body() category: Partial<Category>): Promise<Category> {
    const newCategory = this.categoryRepository.create(category);
    return this.categoryRepository.save(newCategory);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() category: Partial<Category>): Promise<Category | null> {
    await this.categoryRepository.update(id, category);
    return this.categoryRepository.findOne({ where: { id } });
  }

  @Delete(':id')
  async remove(@Param('id') id: number): Promise<void> {
    await this.categoryRepository.delete(id);
  }
}
