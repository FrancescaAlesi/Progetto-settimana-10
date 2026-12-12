const API_KEY = import.meta.env.VITE_OWM_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const buildWeatherUrl = (endpoint, params = {}) => {
  const url = new URL(`${BASE_URL}/${endpoint}`);
  url.searchParams.set('appid', API_KEY);
  url.searchParams.set('lang', 'it');
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });
  return url.toString();
};