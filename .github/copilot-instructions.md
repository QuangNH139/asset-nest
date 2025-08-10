# Asset Management System

This is a NestJS application for asset management with a workflow system:
- picking -> moving out -> checkout -> picking -> move in -> checkin
- location hierarchy: 'ncvh' -> factory 1/2 -> floor 1/2 -> department (dcm/fan/...) -> line 1/2/3/4

## Project Structure
- Asset Module: Manages asset information
- Location Module: Manages location hierarchy
- Workflow Module: Manages asset movement workflow

## Development Guidelines
- Follow NestJS best practices
- Use TypeORM for database operations
- Implement proper validation with class-validator
- Document APIs using Swagger
