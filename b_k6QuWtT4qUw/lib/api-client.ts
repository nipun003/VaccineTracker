import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export class ApiClient {
  private axiosInstance: AxiosInstance;

  constructor(baseUrl: string = API_BASE_URL) {
    this.axiosInstance = axios.create({
      baseURL: baseUrl,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add token
    this.axiosInstance.interceptors.request.use((config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('authToken');
        if (token && config.headers) {
          config.headers['Authorization'] = `Bearer ${token}`;
        }
      }
      return config;
    });

    // Response interceptor to handle errors
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          this.setToken(null);
          return Promise.reject(new Error('Unauthorized. Please login again.'));
        }
        
        const errorMsg = error.response?.data?.message || error.message || 'HTTP Error';
        return Promise.reject(new Error(errorMsg));
      }
    );
  }

  setToken(token: string | null) {
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('authToken', token);
      } else {
        localStorage.removeItem('authToken');
      }
    }
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('authToken');
    }
    return null;
  }

  // Auth endpoints - Spring Boot backend
  async login(email: string, password: string): Promise<any> {
    const response = await this.axiosInstance.post<string>('/auth/login', { email, password });
    const token = response.data;
    
    // Parse JWT to extract user info
    const parts = token.split('.');
    if (parts.length === 3) {
      try {
        const payload = JSON.parse(atob(parts[1]));
        return {
          token,
          user: {
            id: payload.sub || '',
            email: payload.email || email,
            name: payload.name || '',
            role: payload.role || 'ROLE_PARENT',
          },
        };
      } catch (e) {
        return { token, user: { id: '', email, name: '', role: 'ROLE_PARENT' } };
      }
    }
    return { token, user: { id: '', email, name: '', role: 'ROLE_PARENT' } };
  }

  async registerParent(data: any): Promise<any> {
    const response = await this.axiosInstance.post('/parent/register', data);
    return { token: '', user: response.data };
  }

  async registerAdmin(data: any): Promise<any> {
    const response = await this.axiosInstance.post('/hospital/register', data);
    return { token: '', user: response.data };
  }

  // Children endpoints
  async getChildren(): Promise<any[]> {
    const response = await this.axiosInstance.get('/child');
    return response.data;
  }

  async getChild(id: string): Promise<any> {
    const children = await this.getChildren();
    return children.find((c: any) => c.id === id);
  }

  async createChild(data: any): Promise<any> {
    const response = await this.axiosInstance.post('/child', data);
    return response.data;
  }

  async updateChild(id: string, data: any): Promise<any> {
    const response = await this.axiosInstance.put(`/child/${id}`, data);
    return response.data;
  }

  async deleteChild(id: string): Promise<void> {
    await this.axiosInstance.delete(`/child/${id}`);
  }

  // Vaccine endpoints
  async getVaccines(): Promise<any[]> {
    const response = await this.axiosInstance.get('/vaccine');
    return response.data;
  }

  async createVaccine(data: any): Promise<any> {
    const response = await this.axiosInstance.post('/vaccine', data);
    return response.data;
  }

  async updateVaccine(id: string, data: any): Promise<any> {
    const response = await this.axiosInstance.put(`/vaccine/${id}`, data);
    return response.data;
  }

  async deleteVaccine(id: string): Promise<void> {
    await this.axiosInstance.delete(`/vaccine/${id}`);
  }

  // Vaccine Log endpoints
  async getVaccineLogs(childId?: string, status?: string): Promise<any[]> {
    const params = new URLSearchParams();
    if (childId) params.append('childId', childId);
    if (status) params.append('status', status);

    const query = params.toString();
    const response = await this.axiosInstance.get(`/admin/log/filter${query ? '?' + query : ''}`);
    return response.data;
  }

  async markVaccineLogComplete(logId: string): Promise<any> {
    const response = await this.axiosInstance.put(`/admin/log/complete/${logId}`);
    return response.data;
  }

  async createVaccineLog(data: any): Promise<any> {
    const response = await this.axiosInstance.post('/admin/log/add', data);
    return response.data;
  }

  async updateVaccineLog(id: string, data: any): Promise<any> {
    const response = await this.axiosInstance.put(`/vaccine-log/${id}`, data);
    return response.data;
  }

  async deleteVaccineLog(id: string): Promise<void> {
    await this.axiosInstance.delete(`/vaccine-log/${id}`);
  }

  // Dashboard endpoints
  async getAdminDashboard(): Promise<any> {
    const response = await this.axiosInstance.get('/admin/dashboard');
    return response.data;
  }

  async getParentDashboard(childId: string): Promise<any> {
    const response = await this.axiosInstance.get(`/parent/dashboard/${childId}`);
    return response.data;
  }

  // Parent endpoints
  async getParents(): Promise<any[]> {
    const response = await this.axiosInstance.get('/parent');
    return response.data;
  }

  async getParent(id: string): Promise<any> {
    const response = await this.axiosInstance.get(`/parent/${id}`);
    return response.data;
  }

  async deleteParent(id: string): Promise<void> {
    await this.axiosInstance.delete(`/parent/${id}`);
  }

  // PDF Certificate
  async getPdfCertificate(childId: string): Promise<Blob> {
    const response = await this.axiosInstance.get(`/report/certificate/${childId}`, {
      responseType: 'blob'
    });
    return response.data;
  }

  async getPdfCertificateForLog(childId: string, logId: string): Promise<Blob> {
    const response = await this.axiosInstance.get(`/report/certificate/${childId}/log/${logId}`, {
      responseType: 'blob'
    });
    return response.data;
  }
}

// Create and export a singleton instance
export const apiClient = new ApiClient();
