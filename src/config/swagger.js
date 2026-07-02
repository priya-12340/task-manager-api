const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Backend Intern Assignment API',
      version: '1.0.0',
      description: 'REST API with JWT auth, role-based access and CRUD for tasks',
    },
    servers: [{ url: '/api/v1' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  // path to the API route files with jsdoc comments
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
