// src/api/packageApi.js
import API from "./index"; // Index.js se axios instance import kiya

const PACKAGE_ENDPOINT = "/api/packages";

export const getPackages = () => API.get(PACKAGE_ENDPOINT);
export const addPackage = (data) => API.post(PACKAGE_ENDPOINT, data);
export const updatePackage = (id, data) => API.put(`${PACKAGE_ENDPOINT}/${id}`, data);
export const deletePackage = (id) => API.delete(`${PACKAGE_ENDPOINT}/${id}`);