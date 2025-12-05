import axios ,{AxiosError}from "axios";
//edit
export const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

export function getAxiosErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    return (
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "Something went wrong"
    );
  }

  return "Something went wrong";
}

interface FailedRequest {
  resolve: (token: string | null) => void;
  reject: (error: unknown) => void;
}

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((p) => {
    if (error) p.reject(error);
    else p.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,

  async (err) => {
    const original = err.config;

    // Skip refresh token logic for login/register
    if (
      original?.url?.includes("/auth/login") ||
      original?.url?.includes("/auth/register")
    ) {
      return Promise.reject(err);
    }

    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(() => api(original));
      }

      isRefreshing = true;

      try {
        await api.get("/auth/refresh");

        isRefreshing = false;
        processQueue(null, null);

        return api(original);
      } catch (refreshErr) {
        isRefreshing = false;
        processQueue(refreshErr, null);

        localStorage.removeItem("user");
        window.location.href = "/login";

        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(err);
  }
);

