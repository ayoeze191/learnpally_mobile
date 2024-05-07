import axios from 'axios';

const isDev = process.env.NODE_ENV === 'development';

console.log('isDev', isDev);

// baseURL: isDev
//     ? 'http://localhost:3000/api/v1/'
//     : 'https://mapi.learnpally.com/api/v1/'

const http = axios.create({
  baseURL: 'http://localhost:3000/api/v1/',
});

export default http;
