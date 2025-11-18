import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const localhost = 'http://127.0.0.1:8000/v1/';
const serverhost = 'http://111.118.189.10/v1/';
const testhost = 'http://49.50.109.23/v1/';

const host = process.env.NODE_ENV === 'development' ? localhost : `https://${window.location.hostname}/v1/`

const baseQuery = fetchBaseQuery({
  baseUrl: host,
  credentials: 'include',
  prepareHeaders: (headers , { getState }) => {
    const token = getState().login.session_token;
    const session_id = getState().login.session_id;
    
    if (token) {
      headers.set("Session-Id", `${session_id}`);
      headers.set("Session-Token", `${token}`);
      
    }
    return headers;
  },
});

export default baseQuery;
