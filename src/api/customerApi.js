// src/api/customerApi.js
import API from "./index"; // Index.js se axios instance import kiya

// Ab sirf endpoint likhna hai, poora URL nahi
const CUSTOMER_ENDPOINT = "/api/customers";

export const getCustomers = () => API.get(CUSTOMER_ENDPOINT);
export const addCustomer = (data) => API.post(CUSTOMER_ENDPOINT, data);
export const updateCustomer = (id, data) => API.put(`${CUSTOMER_ENDPOINT}/${id}`, data);
export const deleteCustomer = (id) => API.delete(`${CUSTOMER_ENDPOINT}/${id}`);
export const renewCustomer = (id) => API.put(`${CUSTOMER_ENDPOINT}/renew/${id}`);