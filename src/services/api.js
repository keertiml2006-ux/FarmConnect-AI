const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') || '';
const developmentApiUrl = import.meta.env.DEV
  ? `${window.location.protocol}//${window.location.hostname}:8000`
  : '';
const API_BASE_URL = configuredApiUrl || developmentApiUrl;

const getApiConfigurationError = () => {
  if (!API_BASE_URL) {
    return 'Production API is not configured. Set VITE_API_URL in Vercel to the deployed FastAPI HTTPS URL, then redeploy.';
  }

  if (!configuredApiUrl) return '';

  let apiUrl;
  try {
    apiUrl = new URL(configuredApiUrl);
  } catch {
    return 'VITE_API_URL must be an absolute URL for the deployed FastAPI service.';
  }

  if (!['http:', 'https:'].includes(apiUrl.protocol)) {
    return 'VITE_API_URL must use HTTP or HTTPS.';
  }

  if (import.meta.env.PROD && apiUrl.protocol !== 'https:') {
    return 'Production VITE_API_URL must use HTTPS.';
  }

  if (
    import.meta.env.PROD &&
    ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(apiUrl.hostname)
  ) {
    return 'Production VITE_API_URL cannot point to localhost. Set it to the deployed FastAPI HTTPS URL.';
  }

  if (import.meta.env.PROD && apiUrl.origin === window.location.origin) {
    return 'Production VITE_API_URL points to the frontend host. Set it to the separate deployed FastAPI service URL.';
  }

  return '';
};

const API_CONFIGURATION_ERROR = getApiConfigurationError();

const apiFetch = (url, options) => {
  if (API_CONFIGURATION_ERROR) {
    throw new Error(API_CONFIGURATION_ERROR);
  }
  return globalThis.fetch(url, options);
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('fc_token') || sessionStorage.getItem('fc_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const handleResponse = async (res) => {
  if (!res.ok) {
    if (res.status === 401) {
      // Clear invalid/expired token and signal session expiry
      localStorage.removeItem('fc_token');
      sessionStorage.removeItem('fc_token');
      window.dispatchEvent(new Event('farmconnect:unauthorized'));
    }
    let errorDetail = 'An unexpected error occurred.';
    try {
      const data = await res.json();
      errorDetail = data.detail || data.message || JSON.stringify(data);
      if (Array.isArray(errorDetail)) {
        // Pydantic validation error array
        errorDetail = errorDetail.map(e => e.msg || e.message).join(', ');
      }
    } catch {
      errorDetail = `Server returned status ${res.status}: ${res.statusText}`;
    }
    throw new Error(errorDetail);
  }
  return res.json();
};

export const api = {
  // Authentication
  async register(userData) {
    let res;
    try {
      res = await apiFetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error(
          `Could not connect to the FarmConnect API at ${API_BASE_URL}. Check the backend address and CORS settings.`
        );
      }
      throw error;
    }
    return handleResponse(res);
  },

  async login(identifier, password, rememberMe = false) {
    const res = await apiFetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password, remember_me: rememberMe })
    });
    return handleResponse(res);
  },

  async getCurrentUser() {
    const res = await apiFetch(`${API_BASE_URL}/api/auth/me`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async updatePreferredLanguage(language) {
    const res = await apiFetch(`${API_BASE_URL}/api/auth/preferences`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ preferred_language: language })
    });
    return handleResponse(res);
  },

  async chatWithAssistant(language, messages) {
    const res = await apiFetch(`${API_BASE_URL}/api/assistant/chat`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ language, messages })
    });
    return handleResponse(res);
  },

  async forgotPassword(identifier) {
    const res = await apiFetch(`${API_BASE_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier })
    });
    return handleResponse(res);
  },

  async resetPassword(token, newPassword) {
    const res = await apiFetch(`${API_BASE_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, new_password: newPassword })
    });
    return handleResponse(res);
  },

  // Dashboards
  async getFarmerDashboard() {
    const res = await apiFetch(`${API_BASE_URL}/api/dashboard/farmer`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getWorkerDashboard() {
    const res = await apiFetch(`${API_BASE_URL}/api/dashboard/worker`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getAdminDashboard() {
    const res = await apiFetch(`${API_BASE_URL}/api/dashboard/admin`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  // Profiles
  async getFarmerProfile() {
    const res = await apiFetch(`${API_BASE_URL}/api/profiles/farmer/me`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async updateFarmerProfile(data) {
    const res = await apiFetch(`${API_BASE_URL}/api/profiles/farmer/me`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  async getWorkerProfile() {
    const res = await apiFetch(`${API_BASE_URL}/api/profiles/worker/me`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async updateWorkerProfile(data) {
    const res = await apiFetch(`${API_BASE_URL}/api/profiles/worker/me`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  async searchWorkers(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await apiFetch(`${API_BASE_URL}/api/profiles/workers?${query}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  // Reference Catalogs
  async getCrops() {
    const res = await apiFetch(`${API_BASE_URL}/api/reference/crops`);
    return handleResponse(res);
  },

  async getSkills() {
    const res = await apiFetch(`${API_BASE_URL}/api/reference/skills`);
    return handleResponse(res);
  },

  async getTasks() {
    const res = await apiFetch(`${API_BASE_URL}/api/reference/tasks`);
    return handleResponse(res);
  },

  async getEquipment() {
    const res = await apiFetch(`${API_BASE_URL}/api/reference/equipment`);
    return handleResponse(res);
  },

  async getEquipmentListings() {
    const res = await apiFetch(`${API_BASE_URL}/api/equipment/listings`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async createEquipmentListing(data) {
    const res = await apiFetch(`${API_BASE_URL}/api/equipment/listings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  async updateEquipmentListing(listingId, data) {
    const res = await apiFetch(`${API_BASE_URL}/api/equipment/listings/${listingId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  async getEquipmentRequests() {
    const res = await apiFetch(`${API_BASE_URL}/api/equipment/requests`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async createEquipmentRequest(data) {
    const res = await apiFetch(`${API_BASE_URL}/api/equipment/requests`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  async updateEquipmentRequest(requestId, status) {
    const res = await apiFetch(`${API_BASE_URL}/api/equipment/requests/${requestId}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(res);
  },

  async getKarnatakaDistricts() {
    const res = await apiFetch(`${API_BASE_URL}/api/reference/karnataka-districts`);
    return handleResponse(res);
  },

  // Agricultural Job Postings & Farmer Operations
  async createJob(jobData) {
    const res = await apiFetch(`${API_BASE_URL}/api/jobs`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return handleResponse(res);
  },

  async getFarmerJobs(params = {}) {
    const query = new URLSearchParams(params).toString();
    const url = query ? `${API_BASE_URL}/api/jobs?${query}` : `${API_BASE_URL}/api/jobs`;
    const res = await apiFetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getFarmerDashboardSummary() {
    const res = await apiFetch(`${API_BASE_URL}/api/jobs/summary/farmer`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getJobDetails(jobId) {
    const res = await apiFetch(`${API_BASE_URL}/api/jobs/${jobId}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async updateJob(jobId, jobData) {
    const res = await apiFetch(`${API_BASE_URL}/api/jobs/${jobId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return handleResponse(res);
  },

  async cancelJob(jobId) {
    const res = await apiFetch(`${API_BASE_URL}/api/jobs/${jobId}/cancel`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async deleteJob(jobId) {
    const res = await apiFetch(`${API_BASE_URL}/api/jobs/${jobId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  // Worker Dashboard & Applications System
  async getWorkerDashboardSummary() {
    const res = await apiFetch(`${API_BASE_URL}/api/dashboard/worker-summary`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async applyForJob(applicationData) {
    const res = await apiFetch(`${API_BASE_URL}/api/applications`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(applicationData)
    });
    return handleResponse(res);
  },

  async getWorkerApplications(params = {}) {
    const query = new URLSearchParams(params).toString();
    const url = query ? `${API_BASE_URL}/api/applications/worker?${query}` : `${API_BASE_URL}/api/applications/worker`;
    const res = await apiFetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getFarmerApplications(params = {}) {
    const query = new URLSearchParams(params).toString();
    const url = query ? `${API_BASE_URL}/api/applications/farmer?${query}` : `${API_BASE_URL}/api/applications/farmer`;
    const res = await apiFetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getApplicationDetails(applicationId) {
    const res = await apiFetch(`${API_BASE_URL}/api/applications/${applicationId}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async acceptApplication(applicationId) {
    const res = await apiFetch(`${API_BASE_URL}/api/applications/${applicationId}/accept`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async rejectApplication(applicationId) {
    const res = await apiFetch(`${API_BASE_URL}/api/applications/${applicationId}/reject`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async withdrawApplication(applicationId) {
    const res = await apiFetch(`${API_BASE_URL}/api/applications/${applicationId}/withdraw`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  // Workforce Bookings Management
  async getBookings(params = {}) {
    const query = new URLSearchParams(params).toString();
    const url = query ? `${API_BASE_URL}/api/bookings?${query}` : `${API_BASE_URL}/api/bookings`;
    const res = await apiFetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getBookingDetails(bookingId) {
    const res = await apiFetch(`${API_BASE_URL}/api/bookings/${bookingId}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async completeBooking(bookingId) {
    const res = await apiFetch(`${API_BASE_URL}/api/bookings/${bookingId}/complete`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async cancelBooking(bookingId) {
    const res = await apiFetch(`${API_BASE_URL}/api/bookings/${bookingId}/cancel`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  // AI-Based Agricultural Labour Matching System
  async getRecommendedWorkersForJob(jobId, limit = 50) {
    const res = await apiFetch(`${API_BASE_URL}/api/matching/jobs/${jobId}/workers?limit=${limit}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getRecommendedJobsForWorker(limit = 50) {
    const res = await apiFetch(`${API_BASE_URL}/api/matching/worker/recommended-jobs?limit=${limit}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getJobMatchingSummary(jobId) {
    const res = await apiFetch(`${API_BASE_URL}/api/matching/jobs/${jobId}/summary`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async inviteWorkerForJob(jobId, workerId) {
    const res = await apiFetch(`${API_BASE_URL}/api/matching/jobs/${jobId}/invite/${workerId}`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  // Worker Attendance Management System
  async markAttendance(data) {
    const res = await apiFetch(`${API_BASE_URL}/api/attendance/mark`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  async markBatchAttendance(records) {
    const res = await apiFetch(`${API_BASE_URL}/api/attendance/mark-batch`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ records })
    });
    return handleResponse(res);
  },

  async getFarmerAttendance(params = {}) {
    const query = new URLSearchParams();
    if (params.job_id) query.append('job_id', params.job_id);
    if (params.attendance_date) query.append('attendance_date', params.attendance_date);
    if (params.status && params.status !== 'ALL') query.append('status', params.status);
    const qs = query.toString();
    const url = qs ? `${API_BASE_URL}/api/attendance/farmer?${qs}` : `${API_BASE_URL}/api/attendance/farmer`;
    const res = await apiFetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getFarmerAttendanceSummary(params = {}) {
    const query = new URLSearchParams();
    if (params.job_id) query.append('job_id', params.job_id);
    if (params.attendance_date) query.append('attendance_date', params.attendance_date);
    const qs = query.toString();
    const url = qs ? `${API_BASE_URL}/api/attendance/farmer/summary?${qs}` : `${API_BASE_URL}/api/attendance/farmer/summary`;
    const res = await apiFetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getJobAttendanceRoster(jobId, attendanceDate = '') {
    const query = attendanceDate ? `?attendance_date=${encodeURIComponent(attendanceDate)}` : '';
    const res = await apiFetch(`${API_BASE_URL}/api/attendance/job/${jobId}${query}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async updateAttendance(attendanceId, data) {
    const res = await apiFetch(`${API_BASE_URL}/api/attendance/${attendanceId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  async getWorkerAttendance(params = {}) {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'ALL') query.append('status', params.status);
    const qs = query.toString();
    const url = qs ? `${API_BASE_URL}/api/attendance/worker?${qs}` : `${API_BASE_URL}/api/attendance/worker`;
    const res = await apiFetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  // Phase 8: Wage & Payment Management System
  async getFarmerPayments(params = {}) {
    const query = new URLSearchParams();
    if (params.job_id) query.append('job_id', params.job_id);
    if (params.worker_id) query.append('worker_id', params.worker_id);
    if (params.status && params.status !== 'ALL') query.append('status', params.status);
    const qs = query.toString();
    const url = qs ? `${API_BASE_URL}/api/payments/farmer?${qs}` : `${API_BASE_URL}/api/payments/farmer`;
    const res = await apiFetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getWorkerPayments(params = {}) {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'ALL') query.append('status', params.status);
    const qs = query.toString();
    const url = qs ? `${API_BASE_URL}/api/payments/worker?${qs}` : `${API_BASE_URL}/api/payments/worker`;
    const res = await apiFetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getFarmerPaymentSummary(params = {}) {
    const query = new URLSearchParams();
    if (params.job_id) query.append('job_id', params.job_id);
    const qs = query.toString();
    const url = qs ? `${API_BASE_URL}/api/payments/summary/farmer?${qs}` : `${API_BASE_URL}/api/payments/summary/farmer`;
    const res = await apiFetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async getWorkerPaymentSummary() {
    const res = await apiFetch(`${API_BASE_URL}/api/payments/summary/worker`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async calculateWages(data = {}) {
    const res = await apiFetch(`${API_BASE_URL}/api/payments/calculate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  async recordPayment(paymentData) {
    const res = await apiFetch(`${API_BASE_URL}/api/payments/record`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(paymentData)
    });
    return handleResponse(res);
  },

  async getPaymentDetails(paymentId) {
    const res = await apiFetch(`${API_BASE_URL}/api/payments/${paymentId}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  // Notification methods
  async getNotifications() {
    const res = await apiFetch(`${API_BASE_URL}/api/applications/notifications`, {
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async markNotificationRead(notificationId) {
    const res = await apiFetch(`${API_BASE_URL}/api/applications/notifications/${notificationId}/read`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  },

  async markAllNotificationsRead() {
    const res = await apiFetch(`${API_BASE_URL}/api/applications/notifications/read-all`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });
    return handleResponse(res);
  }
};

export default api;
