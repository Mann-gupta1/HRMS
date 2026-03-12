const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || res.statusText || "Request failed");
  }
  return data as T;
}

export const api = {
  employees: {
    list: () => request<import("@/types").Employee[]>("/api/employees"),
    create: (body: {
      employeeId: string;
      fullName: string;
      email: string;
      department: string;
    }) =>
      request<import("@/types").Employee>("/api/employees", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    delete: (id: string) =>
      request<void>(`/api/employees/${id}`, { method: "DELETE" }),
  },
  attendance: {
    list: () =>
      request<(import("@/types").Attendance & { employee?: import("@/types").Employee })[]>(
        "/api/attendance"
      ),
    byEmployee: (employeeId: string, from?: string, to?: string) => {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const q = params.toString();
      return request<import("@/types").Attendance[]>(
        `/api/attendance/employee/${encodeURIComponent(employeeId)}${q ? `?${q}` : ""}`
      );
    },
    mark: (body: {
      employeeId: string;
      date: string;
      status: "Present" | "Absent";
    }) =>
      request<import("@/types").Attendance>("/api/attendance", {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
};
