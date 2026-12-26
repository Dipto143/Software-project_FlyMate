export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'FlyMate REST API',
    version: '1.0.0',
    description: 'Smart Flight & Travel Planning Assistant — Topic T-15, Group 17. JWT Bearer authentication is required for protected endpoints.',
  },
  servers: [{ url: 'http://localhost:5050/api' }],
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
    '/admin/stats': { get: { tags: ['Admin'], summary: 'Aggregate statistics', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Statistics' } } } },    '/flights/deals': { get: { tags: ['Flights'], summary: 'Popular routes and lowest fares (public, no auth)', responses: { '200': { description: 'Deals list' } } } },
    '/flights/price-calendar': { get: { tags: ['Flights'], summary: 'Lowest fare per day for a route (up to 14 days)', security: [{ bearerAuth: [] }], parameters: [
      { name: 'origin', in: 'query', required: true, schema: { type: 'string' }, example: 'DAC' },
      { name: 'destination', in: 'query', required: true, schema: { type: 'string' }, example: 'PEK' },
      { name: 'from', in: 'query', required: true, schema: { type: 'string' }, example: '2026-12-28' },
      { name: 'days', in: 'query', schema: { type: 'integer', default: 7 } },
    ], responses: { '200': { description: 'Daily lowest fares' }, '400': { description: 'Validation error' } } } },
    '/policies': { get: { tags: ['Policies'], summary: 'List policy documents (public)', responses: { '200': { description: 'Policies' } } } },
    '/policies/{slug}': { get: { tags: ['Policies'], summary: 'Get a policy by slug (public)', parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' }, example: 'refund-policy' }], responses: { '200': { description: 'Policy' }, '404': { description: 'Not found' } } } },
    '/travel-guide': { get: { tags: ['AI Assistant'], summary: 'Auto-suggested hotels and interesting areas for a destination (optional transit/layover guide)', security: [{ bearerAuth: [] }], parameters: [
      { name: 'destination', in: 'query', required: true, schema: { type: 'string' }, example: 'PEK' },
      { name: 'transit', in: 'query', schema: { type: 'string' }, example: 'PVG' },
      { name: 'layover', in: 'query', schema: { type: 'integer', minimum: 30, maximum: 1440 }, example: 125 },
    ], responses: { '200': { description: 'Destination guide plus optional transit layover guide' }, '400': { description: 'Validation error' }, '404': { description: 'Destination or transit airport not found' } } } },
    '/assistant/plan': { post: { tags: ['AI Assistant'], summary: 'AI Travel Assistant — build a budget/time/date-aware plan with flights, stays, areas and layover guidance', security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['date', 'budget'], properties: {
      origin: { type: 'string', example: 'DAC' }, destination: { type: 'string', example: 'PEK', description: 'Optional — omit to let AI pick an affordable destination' },
      date: { type: 'string', example: '2026-12-28' }, days: { type: 'integer', minimum: 1, maximum: 14, default: 5 }, budget: { type: 'number', minimum: 50 },
      travelers: { type: 'integer', minimum: 1, maximum: 4, default: 1 }, interests: { type: 'array', items: { type: 'string', enum: ['Culture', 'Food', 'Nature', 'Shopping', 'Nightlife', 'Family'] } },
      flightId: { type: 'integer', description: 'Optional specific flight id to re-plan with its transit/layover guidance' },
    } } } } }, responses: { '200': { description: 'Generated travel plan: flight, hotel, areas, budget breakdown, day-by-day itinerary, tips and transit guide' }, '400': { description: 'Validation error' }, '404': { description: 'No flights / destination not found' } } } },
    '/bookings': {
      get: { tags: ['Bookings'], summary: 'List own bookings with flight, payment and refund/change info', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Bookings' } } },
      post: { tags: ['Bookings'], summary: 'Create a booking (pending_payment)', security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['flightId', 'passengerName', 'seats'], properties: { flightId: { type: 'integer' }, passengerName: { type: 'string' }, seats: { type: 'integer', minimum: 1, maximum: 4 } } } } } }, responses: { '201': { description: 'Booking created' }, '400': { description: 'Validation error' }, '404': { description: 'Flight not found' } } },
    },
    '/bookings/{id}': { get: { tags: ['Bookings'], summary: 'Get own booking details and refund estimate', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { '200': { description: 'Booking' }, '403': { description: 'Not owner' }, '404': { description: 'Not found' } } } },
    '/bookings/{id}/pay': { post: { tags: ['Bookings'], summary: 'Pay for a pending booking', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['method'], properties: { method: { type: 'string', enum: ['card', 'bkash', 'paypal', 'bank_transfer'] }, simulateFailure: { type: 'boolean' } } } } } }, responses: { '200': { description: 'Booking confirmed and payment paid' }, '402': { description: 'Simulated payment failure' }, '409': { description: 'Already paid/cancelled' } } } },
    '/bookings/{id}/refund': { post: { tags: ['Bookings'], summary: 'Apply cabin-based refund policy to a confirmed booking', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { '200': { description: 'Refund processed with RFD reference' }, '409': { description: 'Not refundable' } } } },
    '/bookings/{id}/cancel': { post: { tags: ['Bookings'], summary: 'Cancel a pending booking or refund/cancel a confirmed booking', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { '200': { description: 'Booking cancelled' }, '409': { description: 'Already cancelled' } } } },
    '/bookings/{id}/change-options': { get: { tags: ['Bookings'], summary: 'Alternative flights and change fees for a confirmed booking', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { '200': { description: 'Change options and policy' }, '409': { description: 'Booking not changeable' } } } },
    '/bookings/{id}/change': { post: { tags: ['Bookings'], summary: 'Change a confirmed booking to another same-route flight (max 2)', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['newFlightId'], properties: { newFlightId: { type: 'integer' } } } } } }, responses: { '200': { description: 'Flight changed with fee and new total' }, '400': { description: 'Invalid change' }, '409': { description: 'Change limit reached' } } } },
  },
};
