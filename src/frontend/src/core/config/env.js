export const appConfig = {
  apiGatewayUrl: import.meta.env.VITE_API_GATEWAY_URL ?? '/api',
  useMocks: import.meta.env.VITE_USE_MOCKS === 'true',
}
