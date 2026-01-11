"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const API_URL = 'http://localhost:5000/api';
async function debugAnalytics() {
    try {
        console.log('Logging in...');
        const loginRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@skillconnect.com',
                password: 'admin123'
            })
        });
        if (!loginRes.ok) {
            const err = await loginRes.text();
            throw new Error(`Login failed: ${loginRes.status} ${err}`);
        }
        const loginData = await loginRes.json();
        const token = loginData.data.token;
        console.log('Login successful. Token:', token);
        console.log('Fetching analytics trends...');
        const analyticsRes = await fetch(`${API_URL}/admin/analytics/trends`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        if (!analyticsRes.ok) {
            const err = await analyticsRes.text();
            console.error('API Error Status:', analyticsRes.status);
            console.error('API Error Data:', err);
            try {
                console.error('Parsed Error:', JSON.parse(err));
            }
            catch (e) { }
        }
        else {
            const data = await analyticsRes.json();
            console.log('Analytics Response Data:', JSON.stringify(data, null, 2));
        }
    }
    catch (error) {
        console.error('Error:', error.message);
    }
}
debugAnalytics();
//# sourceMappingURL=debug-analytics.js.map