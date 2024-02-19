import axios from 'axios';

const http = axios.create({
  baseURL: 'https://mapi.learnpally.com/api/v1/',
});

export default http;
