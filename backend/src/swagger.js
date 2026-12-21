export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'FlyMate REST API',
    version: '1.0.0',
    description: 'Smart Flight & Travel Planning Assistant — Topic T-15, Group 17. JWT Bearer authentication is required for protected endpoints.',
  },
  servers: [{ url: 'http://localhost:5000/api' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    '/auth/register': { post: { tags: ['Auth'], summary: 'Register a Traveler account', responses: { '201': { description: 'Created' }, '400': { description: 'Validation error' }, '409': { description: 'Email exists' } } } },
    '/auth/login': { post: { tags: ['Auth'], summary: 'Log in and receive JWT', responses: { '200': { description: 'Token and user' }, '401': { description: 'Invalid credentials' }, '403': { description: 'Blocked account' } } } },
    '/auth/logout': { post: { tags: ['Auth'], summary: 'Logout (client clears token)', security: [{ bearerAuth: [] }], responses: { '204': { description: 'No content' } } } },
    '/auth/me': { get: { tags: ['Auth'], summary: 'Current authenticated user', security: [{ bearerAuth: [] }], responses: { '200': { description: 'User' } } } },
    '/profile': {
      get: { tags: ['Profile'], summary: 'View own profile', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Profile' } } },
      put: { tags: ['Profile'], summary: 'Update own name and email', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Updated profile' }, '400': { description: 'Validation error' }, '409': { description: 'Email exists' } } },
    },
    '/airlines': { get: { tags: ['Catalogue'], summary: 'List airlines', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Airlines' } } } },
    '/airports': { get: { tags: ['Catalogue'], summary: 'List airports', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Airports' } } } },
    '/flights': { get: { tags: ['Flights'], summary: 'Search and filter flights', security: [{ bearerAuth: [] }], parameters: [
      { name: 'origin', in: 'query', schema: { type: 'string' } }, { name: 'destination', in: 'query', schema: { type: 'string' } },
      { name: 'date', in: 'query', schema: { type: 'string' } }, { name: 'airline', in: 'query', schema: { type: 'string' } },
      { name: 'cabinClass', in: 'query', schema: { type: 'string' } }, { name: 'minPrice', in: 'query', schema: { type: 'number' } },
      { name: 'maxPrice', in: 'query', schema: { type: 'number' } }, { name: 'page', in: 'query', schema: { type: 'integer' } },
      { name: 'limit', in: 'query', schema: { type: 'integer' } }, { name: 'sort', in: 'query', schema: { type: 'string' } },
    ], responses: { '200': { description: 'Paginated flights' } } } },
    '/flights/compare': { get: { tags: ['Flights'], summary: 'Compare 2–4 flights', security: [{ bearerAuth: [] }], parameters: [{ name: 'ids', in: 'query', required: true, schema: { type: 'string' }, example: '1,2,3' }], responses: { '200': { description: 'Comparison result' } } } },
    '/flights/{id}': { get: { tags: ['Flights'], summary: 'Get flight details', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { '200': { description: 'Flight' }, '404': { description: 'Not found' } } } },
    '/saved-flights': {
      get: { tags: ['Saved Flights'], summary: 'List saved flights', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Saved flights' } } },
      post: { tags: ['Saved Flights'], summary: 'Save a flight', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Saved' }, '409': { description: 'Already saved' } } },
    },
    '/saved-flights/{flightId}': { delete: { tags: ['Saved Flights'], summary: 'Remove a saved flight', security: [{ bearerAuth: [] }], parameters: [{ name: 'flightId', in: 'path', required: true, schema: { type: 'integer' } }], responses: { '204': { description: 'Removed' } } } },
    '/trips': {
      get: { tags: ['Trips'], summary: 'List own trips with budget summary', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Trips' } } },
      post: { tags: ['Trips'], summary: 'Create a trip', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Created' }, '400': { description: 'Validation error' } } },
    },
    '/trips/{id}': {
      get: { tags: ['Trips'], summary: 'Get own trip with budget', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Trip' }, '403': { description: 'Forbidden' }, '404': { description: 'Not found' } } },
      put: { tags: ['Trips'], summary: 'Update own trip', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Updated' }, '409': { description: 'Date conflict' } } },
      delete: { tags: ['Trips'], summary: 'Delete own trip (cascade activities/expenses)', security: [{ bearerAuth: [] }], responses: { '204': { description: 'Deleted' } } },
    },
    '/trips/{tripId}/budget': { get: { tags: ['Trips'], summary: 'Budget summary', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Budget' } } } },
    '/trips/{tripId}/activities': {
      get: { tags: ['Activities'], summary: 'List activities', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Activities' } } },
      post: { tags: ['Activities'], summary: 'Create activity within trip dates', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Created' }, '400': { description: 'Date outside range' } } },
    },
    '/activities/{id}': {
      put: { tags: ['Activities'], summary: 'Update activity', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Updated' } } },
      delete: { tags: ['Activities'], summary: 'Delete activity', security: [{ bearerAuth: [] }], responses: { '204': { description: 'Deleted' } } },
    },
    '/trips/{tripId}/expenses': {
      get: { tags: ['Expenses'], summary: 'List expenses', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Expenses' } } },
      post: { tags: ['Expenses'], summary: 'Create expense', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Created' }, '400': { description: 'Validation error' } } },
    },
    '/expenses/{id}': {
      put: { tags: ['Expenses'], summary: 'Update expense', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Updated' } } },
      delete: { tags: ['Expenses'], summary: 'Delete expense', security: [{ bearerAuth: [] }], responses: { '204': { description: 'Deleted' } } },
    },
    '/admin/flights': {
      get: { tags: ['Admin'], summary: 'List all flights (paginated)', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Flights' } } },
      post: { tags: ['Admin'], summary: 'Create flight', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Created' } } },
    },
    '/admin/flights/{id}': {
      put: { tags: ['Admin'], summary: 'Update flight', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Updated' } } },
      delete: { tags: ['Admin'], summary: 'Delete unreferenced flight', security: [{ bearerAuth: [] }], responses: { '204': { description: 'Deleted' }, '409': { description: 'Referenced by saved flights' } } },
    },
    '/admin/airlines': { post: { tags: ['Admin'], summary: 'Create airline', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Created' } } } },
    '/admin/airlines/{id}': {
      put: { tags: ['Admin'], summary: 'Update airline', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Updated' } } },
      delete: { tags: ['Admin'], summary: 'Delete unreferenced airline', security: [{ bearerAuth: [] }], responses: { '204': { description: 'Deleted' }, '409': { description: 'Referenced by flights' } } },
    },
    '/admin/airports': { post: { tags: ['Admin'], summary: 'Create airport', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Created' } } } },
    '/admin/airports/{id}': {
      put: { tags: ['Admin'], summary: 'Update airport', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Updated' } } },
      delete: { tags: ['Admin'], summary: 'Delete unreferenced airport', security: [{ bearerAuth: [] }], responses: { '204': { description: 'Deleted' }, '409': { description: 'Referenced by flights' } } },
    },
    '/admin/users': { get: { tags: ['Admin'], summary: 'List users', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Users' } } } },
    '/admin/users/{id}/status': { patch: { tags: ['Admin'], summary: 'Block or unblock user', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Updated status' } } } },
    '/admin/stats': { get: { tags: ['Admin'], summary: 'Aggregate statistics', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Statistics' } } } },
  },
};
