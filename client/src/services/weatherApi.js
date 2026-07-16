import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api/weather';

export const getCurrentWeather = async (city) => {
  const response = await axios.get(`${BASE_URL}/current`, {
    params: { city }
  });
  return response.data;
};

export const getForecast = async (city) => {
  const response = await axios.get(`${BASE_URL}/forecast`, {
    params: { city }
  });
  return response.data;
};
