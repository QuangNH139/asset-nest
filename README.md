# Asset Management System

An Android application for managing assets through various workflow states using API calls.

## Description

Asset Management System is a comprehensive solution for tracking assets as they move through different stages of a workflow:
- picking -> moving out -> checkout -> picking -> move in -> checkin

The system also supports a hierarchical location structure:
- 'ncvh' -> factory 1/2 -> floor 1/2 -> department (dcm/fan/...) -> line 1/2/3/4

## Recent Architecture Changes

The application has been refactored to:

1. **Remove Room Database Dependencies**:
   - Removed all Room annotations from model classes
   - Removed Room dependencies from build.gradle
   - Eliminated local database persistence

2. **API-Only Implementation**:
   - All data operations now use Retrofit API calls
   - Added in-memory caching for offline functionality

## Features

- **Asset Management**: Create, update, delete, and view assets
- **Location Management**: Manage hierarchical location structure
- **Workflow Tracking**: Track asset movements through the workflow process
- **Validation**: Ensure proper workflow transitions
- **API Endpoints**: RESTful API for all operations

## Technology Stack

- **Framework**: NestJS
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Language**: TypeScript

## Installation

```bash
# Install dependencies
$ npm install
```

## Configuration

Update the database configuration in `src/app.module.ts` to match your PostgreSQL settings.

```typescript
TypeOrmModule.forRoot({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'your_username',
  password: 'your_password',
  database: 'asset_management',
  entities: [Asset, Location, AssetMovement],
  synchronize: true, // Set to false in production
})
```

## Running the App

```bash
# Development
$ npm run start

# Watch mode
$ npm run start:dev

# Production mode
$ npm run start:prod
```

## API Documentation

### Asset Endpoints

- `GET /asset` - List all assets
- `GET /asset/:id` - Get a specific asset
- `POST /asset` - Create a new asset
- `PATCH /asset/:id` - Update an asset
- `DELETE /asset/:id` - Delete an asset

### Location Endpoints

- `GET /location` - List all locations
- `GET /location?type=factory` - List locations of a specific type
- `GET /location/:id` - Get a specific location
- `POST /location` - Create a new location
- `PATCH /location/:id` - Update a location
- `DELETE /location/:id` - Delete a location

### Workflow Endpoints

- `GET /workflow/movements` - List all asset movements
- `GET /workflow/movements?assetId=1234` - List movements for a specific asset
- `GET /workflow/movements/:id` - Get a specific movement
- `POST /workflow/movements` - Create a new movement
- `PATCH /workflow/movements/:id` - Update a movement
- `DELETE /workflow/movements/:id` - Delete a movement

## Workflow Process

1. **Picking**: Initial stage when an asset is picked for use
2. **Moving Out**: Asset is removed from its current location
3. **Checkout**: Asset is checked out to a user/department
4. **Picking**: Asset is picked again for return
5. **Move In**: Asset is moved back to a location
6. **Checkin**: Final stage when an asset is checked back in

## License

This project is MIT licensed.
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
