// src/api/index.js
import axios from "axios";
import { API_URL } from "../env.js"; // env.js import kiya (Note: Aap ne path apne hisaab se theek karna hai)

const API = axios.create({
  baseURL: API_URL // Ab ye hardcoded nahi hai
});

export default API;