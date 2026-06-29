export const WP_URL =
  process.env.NEXT_PUBLIC_WORDPRESS_URL ||
  "http://localhost/backend/wp-json";

/**
 * Automatically fixes localhost URLs in API responses to prevent Private Network Access prompts
 */
function fixLocalUrls(data: any): any {
  if (!data) return data;

  const localPattern = /http:\/\/localhost\/vmsoftsys/g;
  const prodUrl = "https://vmsoftsys.com";

  if (typeof data === "string") {
    return data.replace(localPattern, prodUrl);
  }

  if (Array.isArray(data)) {
    return data.map(fixLocalUrls);
  }

  if (typeof data === "object") {
    const fixed: any = {};
    for (const key in data) {
      fixed[key] = fixLocalUrls(data[key]);
    }
    return fixed;
  }

  return data;
}

/**
 * Robust fetch with built-in retry logic for build-time reliability
 */
async function fetchWithRetry(
  url: string,
  options: any = {},
  retries = 5,
  backoff = 1000,
) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, { ...options });
      if (res.ok) return res;

      // If we get a rate limit or server error, wait and retry
      if (res.status === 429 || res.status >= 500) {
        console.warn(
          `[WP API] Rate limited or server error (${res.status}) on ${url}. Retry ${i + 1}/${retries}...`,
        );
      } else {
        // Other errors might not benefit from retry, but let's be safe for build
        console.warn(
          `[WP API] Fetch error (${res.status}) on ${url}. Retry ${i + 1}/${retries}...`,
        );
      }
    } catch (err: any) {
      console.warn(
        `[WP API] Network error on ${url}: ${err.message}. Retry ${i + 1}/${retries}...`,
      );
    }

    // Wait before next attempt
    await new Promise((resolve) => setTimeout(resolve, backoff * (i + 1)));
  }
  return fetch(url, options); // Final attempt
}

export async function getPosts(token?: string) {
  const res = await fetch(`${WP_URL}/wp/v2/posts?_embed&per_page=100`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });

  const contentType = res.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) {
    console.error("Non-JSON response received from getPosts");
    return [];
  }

  if (!res.ok) return [];
  const data = await res.json();
  return fixLocalUrls(data);
}

export async function getDashboardPosts(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/blog/list`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });

  const contentType = res.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) return [];
  if (!res.ok) return [];
  const data = await res.json();
  return fixLocalUrls(data);
}

export async function getPostBySlug(slug: string) {
  const res = await fetchWithRetry(
    `${WP_URL}/wp/v2/posts?slug=${slug}&_embed`,
    {
      cache: "no-store",
    },
  );
  const posts = await res.json();
  return fixLocalUrls(posts[0]);
}

export async function getServices(token?: string) {
  const res = await fetch(`${WP_URL}/wp/v2/service?_embed&per_page=100`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data = await res.json();
  return fixLocalUrls(data);
}

export async function getServiceBySlug(slug: string) {
  const res = await fetchWithRetry(
    `${WP_URL}/wp/v2/service?slug=${slug}&_embed`,
    {
      cache: "no-store",
    },
  );
  const services = await res.json();
  return fixLocalUrls(services[0]);
}

export async function getServiceBySlugForStatic(slug: string) {
  const res = await fetch(`${WP_URL}/wp/v2/service?slug=${slug}&_embed`, {
    cache: "force-cache",
  });
  if (!res.ok) return null;
  const services = await res.json();
  return fixLocalUrls(services[0]);
}

export async function getProjectBySlug(slug: string) {
  const res = await fetchWithRetry(
    `${WP_URL}/wp/v2/project?slug=${slug}&_embed`,
    {
      cache: "no-store",
    },
  );
  const projects = await res.json();
  return fixLocalUrls(projects[0]);
}

export async function getTeamMembers() {
  const res = await fetch(`${WP_URL}/wp/v2/team_member?_embed&per_page=100`);
  if (!res.ok) return [];
  const members = await res.json();
  // Sort heavily explicitly using the user-defined priority field gracefully injected
  return members.sort(
    (a: any, b: any) => (a.priority || 99) - (b.priority || 99),
  );
}

export async function getJobs(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/jobs`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });
  if (!res.ok) return [];
  return res.json();
}

export async function manageJob(
  action: "create" | "update" | "delete",
  data: any,
  token?: string,
) {
  if (action === "delete") {
    const res = await fetch(`${WP_URL}/vmsoftsys/v1/jobs/delete/${data.id}`, {
      method: "DELETE",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: "include",
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Failed to delete job");
    }
    return res.json();
  }

  const res = await fetch(`${WP_URL}/vmsoftsys/v1/jobs/manage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
    credentials: "include",
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || `Failed to ${action} job`);
  }
  return result;
}

export async function getProjects(token?: string) {
  try {
    const res = await fetch(`${WP_URL}/wp/v2/project?_embed&per_page=100`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    });

    if (!res.ok) {
      console.warn(
        `[getProjects] API returned ${res.status}: ${res.statusText}`,
      );
      return [];
    }

    const data = await res.json();
    return fixLocalUrls(data);
  } catch (error) {
    console.error("[getProjects] Fetch error:", error);
    return [];
  }
}

// Projects JSON storage — uses a standard WordPress post as a JSON store.
// The post slug is 'vmsoftsys-projects-json' and the JSON is stored in the post content.
const PROJECTS_POST_SLUG = "vmsoftsys-projects-json";

export async function getProjectsJson() {
  try {
    const cacheBuster = Date.now();
    // 1. First try the custom endpoint (most reliable as it bypasses WP filters)
    try {
      const customRes = await fetch(
        `${WP_URL}/vmsoftsys/v1/projects/json-data?_t=${cacheBuster}`,
        {
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            Pragma: "no-cache",
          },
        },
      );
      if (customRes.ok) {
        const data = await customRes.json();
        if (Array.isArray(data)) return data;
      }
    } catch (e) {
      console.warn("Custom projects JSON endpoint failed, using fallback...");
    }

    // 2. Fallback: try multiple potential WordPress storage endpoints
    const storageEndpoints = [
      `${WP_URL}/wp/v2/project_json?slug=${PROJECTS_POST_SLUG}&_t=${cacheBuster}`, // New CPT specifically for JSON
      `${WP_URL}/wp/v2/project?slug=${PROJECTS_POST_SLUG}&_t=${cacheBuster}`, // Legacy CPT
      `${WP_URL}/wp/v2/posts?slug=${PROJECTS_POST_SLUG}&_t=${cacheBuster}`, // Legacy regular post
    ];

    for (const url of storageEndpoints) {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (res.ok) {
          const posts = await res.json();
          if (Array.isArray(posts) && posts.length > 0) {
            // Prefer raw content if available (often provided by some plugins or custom rest fields)
            const content =
              posts[0].content?.raw || posts[0].content?.rendered || "";

            // Clean up WordPress modifications
            const clean = content
              .replace(/<\/?[^>]+(>|$)/g, "") // Remove HTML tags
              .replace(/&amp;/g, "&")
              .replace(/&lt;/g, "<")
              .replace(/&gt;/g, ">")
              .replace(/&quot;/g, '"')
              .replace(/&#8220;/g, '"')
              .replace(/&#8221;/g, '"')
              .replace(/&#8216;/g, "'")
              .replace(/&#8217;/g, "'")
              .replace(/\u201C/g, '"')
              .replace(/\u201D/g, '"')
              .replace(/\u2018/g, "'")
              .replace(/\u2019/g, "'")
              .replace(/&nbsp;/g, " ")
              .trim();

            try {
              const parsed = JSON.parse(clean);
              if (Array.isArray(parsed)) return parsed;
            } catch (e) {
              console.error(`Failed to parse JSON from ${url}:`, e);
            }
          }
        }
      } catch (e) {
        console.warn(`Fallback fetch failed for ${url}`);
      }
    }

    return [];
  } catch (error) {
    console.error("getProjectsJson error:", error);
    return [];
  }
}

export async function updateProjectsJson(projects: any[], token?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  // 1. Try custom endpoint first (most reliable)
  try {
    const customRes = await fetch(`${WP_URL}/vmsoftsys/v1/projects/json-data`, {
      method: "POST",
      headers,
      body: JSON.stringify({ projects }),
    });
    if (customRes.ok) {
      return customRes.json();
    }
  } catch (e) {
    console.warn("Custom projects update endpoint failed, trying fallback...");
  }

  // 2. Fallback: Save directly to the 'project' CPT via standard REST API
  const jsonString = JSON.stringify(projects, null, 2);

  // Check if the storage post already exists in the 'project_json' CPT
  const existingRes = await fetch(
    `${WP_URL}/wp/v2/project_json?slug=${PROJECTS_POST_SLUG}`,
    { cache: "no-store", headers },
  );
  const existing = await existingRes.json();

  if (Array.isArray(existing) && existing.length > 0) {
    // Update existing post in CPT
    const postId = existing[0].id;
    const res = await fetch(`${WP_URL}/wp/v2/project_json/${postId}`, {
      method: "POST", // Standard WP REST API uses POST for updates
      headers,
      body: JSON.stringify({
        content: jsonString,
        status: "publish",
      }),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to update projects CPT post");
    }
    return { success: true, method: "cpt-update" };
  } else {
    // Create new post in CPT
    const res = await fetch(`${WP_URL}/wp/v2/project_json`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        title: "Project JSON Data Store",
        slug: PROJECTS_POST_SLUG,
        content: jsonString,
        status: "publish",
      }),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to create projects CPT post");
    }
    return { success: true, method: "cpt-create" };
  }
}

export async function getAttendance(
  userId?: number,
  date?: string,
  token?: string,
) {
  let url = `${WP_URL}/wp/v2/attendance?per_page=100&_embed`;
  if (userId) url += `&author=${userId}`;
  if (date) url += `&search=${date}`;

  const res = await fetch(url, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function clockAttendance(
  type: "login" | "logout",
  token?: string,
): Promise<{
  success: boolean;
  type: string;
  time: string;
  message: string;
  post_id?: number;
}> {
  // Get the client's LOCAL date and time to avoid server UTC/IST midnight mismatch
  const now = new Date();
  const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const localTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;

  const res = await fetch(`${WP_URL}/vmsoftsys/v1/attendance/clock`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      type,
      local_date: localDate,
      local_time: localTime,
    }),
    credentials: "include",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || `Clock ${type} failed`);
  }
  return data;
}

export async function getTodayAttendance(token?: string): Promise<{
  clocked_in: boolean;
  clocked_out: boolean;
  login_time: string | null;
  logout_time: string | null;
  post_id?: number;
  date: string;
}> {
  // Pass local date so server can match attendance by client's timezone date
  const now = new Date();
  const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const res = await fetch(
    `${WP_URL}/vmsoftsys/v1/attendance/today?local_date=${localDate}`,
    {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: "include",
    },
  );
  if (!res.ok) {
    return {
      clocked_in: false,
      clocked_out: false,
      login_time: null,
      logout_time: null,
      date: "",
    };
  }
  return res.json();
}

// Legacy wrapper - now delegates to the dedicated custom endpoint
export async function recordAttendance(
  userId: number,
  type: "login" | "logout",
  token?: string,
  entryId?: number,
) {
  return clockAttendance(type, token);
}

export async function updateAttendance(id: number, data: any, token?: string) {
  const res = await fetch(`${WP_URL}/wp/v2/attendance/${id}`, {
    method: "POST", // WP REST API uses POST with /id for updates
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
    credentials: "include",
  });
  return res.json();
}

export async function manageWorksheet(
  action: "create" | "update" | "delete",
  data: any,
  token?: string,
) {
  if (action === "delete") {
    const res = await fetch(
      `${WP_URL}/vmsoftsys/v1/worksheets/delete/${data.id}`,
      {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      },
    );
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Worksheet delete failed");
    }
    return res.json();
  }

  // For create & update — use the reliable custom endpoint
  const url = `${WP_URL}/vmsoftsys/v1/worksheets/save`;
  const payload = { ...data };
  if (!payload.date) {
    payload.date = new Date().toISOString().split("T")[0];
  }

  console.log(
    "[manageWorksheet] Sending to:",
    url,
    "| token:",
    !!token,
    "| entries:",
    data.worksheet_entries?.length,
  );

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
    credentials: "include",
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    console.error("[manageWorksheet] Error:", error);
    throw new Error(error.message || `Worksheet ${action} failed`);
  }
  return res.json();
}

export async function addTaskComment(
  postId: string | number,
  text: string,
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/comments/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ post_id: postId, text }),
    credentials: "include",
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to add comment");
  }
  return res.json();
}

export async function updateTaskComment(
  postId: string | number,
  commentId: string,
  text: string,
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/comments/update`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ post_id: postId, comment_id: commentId, text }),
    credentials: "include",
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to update comment");
  }
  return res.json();
}

export async function deleteTaskComment(
  postId: string | number,
  commentId: string,
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/comments/delete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ post_id: postId, comment_id: commentId }),
    credentials: "include",
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to delete comment");
  }
  return res.json();
}

export async function manageTask(
  action: "create" | "update" | "delete",
  taskData: any,
  token?: string,
) {
  let url: string;
  let method: string;
  let body: string | undefined;

  if (action === "delete") {
    const taskId = String(taskData.id);
    // Worksheet IDs use the format ws_{userId}_... — route to the correct endpoint
    const isWorksheet = taskId.startsWith("ws_") || taskData.post_type === "worksheet";
    if (isWorksheet) {
      url = `${WP_URL}/vmsoftsys/v1/worksheets/delete/${taskId}`;
    } else {
      url = `${WP_URL}/vmsoftsys/v1/tasks/delete/${taskId}`;
    }
    method = "DELETE";
    body = undefined;
  } else {
    // create or update — both go to /tasks/manage
    url = `${WP_URL}/vmsoftsys/v1/tasks/manage`;
    method = "POST";
    body = JSON.stringify(taskData);
  }

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body,
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || `Failed to ${action} task`);
  }
  return result;
}

export async function getUsers(token?: string, date?: string) {
  let url = `${WP_URL}/vmsoftsys/v1/employees`;
  if (date) {
    url += `?date=${date}`;
  }

  const res = await fetch(url, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function getUserProfile(id: number | string, token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/users/${id}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) throw new Error("User not found");
  return res.json();
}

export async function manageUser(
  action: "create" | "update" | "delete",
  userData: any,
  token?: string
) {
  let url = `${WP_URL}/wp/v2/users${userData.id ? `/${userData.id}` : ""}`;
  let method = action === "create" ? "POST" : action === "delete" ? "DELETE" : "POST";

  // Use custom endpoints for create/update to handle roles and custom logic reliably
  if (action === "create") {
    url = `${WP_URL}/vmsoftsys/v1/employees/add`;
  } else if (action === "update") {
    url = `${WP_URL}/vmsoftsys/v1/users/update-profile`;
  } else if (action === "delete") {
    const reassignId = userData.reassign || 1;
    url += `?force=true&reassign=${reassignId}`;
  }

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: action === "delete" ? undefined : JSON.stringify(userData),
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || `Failed to ${action} user`);
  }
  return result;
}

export async function updateUser(
  userId: number,
  userData: any,
  token?: string,
) {
  const res = await fetch(`${WP_URL}/wp/v2/users/${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(userData),
  });
  return res.json();
}

export async function getPayslips(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/admin/payslips`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function getMyPayslips(token?: string) {
  const res = await fetch(`${WP_URL}/payroll/v1/my-payslips`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function managePayslip(
  action: "create" | "update" | "delete",
  data: any,
  token?: string,
) {
  const { id, ...rest } = data;
  const url = `${WP_URL}/wp/v2/payslip${id ? `/${id}` : ""}`;

  const res = await fetch(url, {
    method:
      action === "create" ? "POST" : action === "delete" ? "DELETE" : "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body:
      action === "delete"
        ? undefined
        : JSON.stringify(action === "create" ? rest : data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || `Failed to ${action} payslip`);
  }
  return res.json();
}
export async function login(credentials: any) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
    credentials: "include", // Required for cookies
  });

  const contentType = res.headers.get("content-type");
  if (!res.ok) {
    if (contentType && contentType.includes("application/json")) {
      const error = await res.json();
      throw new Error(error.message || "Login failed");
    }
    throw new Error(`Login failed: ${res.statusText}`);
  }

  if (!contentType || !contentType.includes("application/json")) {
    throw new Error("Invalid server response (Expected JSON)");
  }

  return res.json();
}

export async function logout(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/auth/logout`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.json();
}

// Registration & OTP
export async function sendOTP(email: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to send OTP");
  }
  return res.json();
}

export async function requestApproval(data: {
  email: string;
  name: string;
  username?: string;
  role: string;
  secret_code: string;
  face_image: string;
  otp: string;
  password?: string;
}) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/auth/request-approval`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to submit request");
  }
  return res.json();
}

export async function validateSecurityCode(code: string) {
  const res = await fetch(
    `${WP_URL}/vmsoftsys/v1/auth/validate-security-code/`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    },
  );
  return res.json();
}

// Admin Approvals
export async function getApprovals(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/admin/approvals`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function acknowledgeApprovals(ids: number[], token?: string) {
  const res = await fetch(
    `${WP_URL}/vmsoftsys/v1/admin/approvals/acknowledge`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ ids }),
    },
  );
  if (!res.ok) throw new Error("Failed to acknowledge");
  return res.json();
}

export async function acknowledgeContact(ids: number[], token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/contact/acknowledge`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ ids }),
  });
  if (!res.ok) throw new Error("Failed to acknowledge");
  return res.json();
}

export async function approveRequest(
  data: {
    request_id: number;
    role: string;
    secret_code: string;
    job_title?: string;
    employee_id?: string;
    joining_date?: string;
    username?: string;
  },
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/admin/approve-request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Approval failed");
  }
  return res.json();
}

export async function sendPayslipEmail(
  data: {
    employee_id: number;
    payslip_id: number;
  },
  token?: string,
) {
  const res = await fetch(`${WP_URL}/payroll/v1/send-email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to send payslip email");
  }
  return res.json();
}

export async function rejectRequest(request_id: number, token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/admin/reject-request`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ request_id }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Rejection failed");
  }
  return res.json();
}

export async function getEmployees() {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/employees`);
  if (!res.ok) return [];
  return res.json();
}

// Post Management
export async function managePost(
  action: "create" | "update" | "delete",
  postData: any,
  token?: string,
) {
  let url = `${WP_URL}/wp/v2/posts`;
  let method = "POST";

  if (action === "update") {
    url = `${WP_URL}/wp/v2/posts/${postData.id}`;
  } else if (action === "delete") {
    url = `${WP_URL}/wp/v2/posts/${postData.id}?force=true`;
    method = "DELETE";
  }

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: action === "delete" ? undefined : JSON.stringify(postData),
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || `Failed to ${action} post`);
  }
  return result;
}

// Category Management
export async function getCategories(token?: string) {
  const res = await fetch(`${WP_URL}/wp/v2/categories?per_page=100`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });
  if (!res.ok) return [];
  return res.json();
}

export async function manageCategory(
  action: "create" | "update",
  data: { id?: number; name: string; description?: string },
  token?: string,
) {
  let url = `${WP_URL}/wp/v2/categories`;
  if (action === "update") {
    url = `${WP_URL}/wp/v2/categories/${data.id}`;
  }

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || `Failed to ${action} category`);
  }
  return result;
}

export async function deleteCategory(id: number, token?: string) {
  const res = await fetch(`${WP_URL}/wp/v2/categories/${id}?force=true`, {
    method: "DELETE",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || "Failed to delete category");
  }
  return result;
}

// Service Management
export async function manageService(
  action: "create" | "update" | "delete",
  data: any,
  token?: string,
) {
  let url = `${WP_URL}/wp/v2/service`;
  let method = "POST";

  if (action === "update") {
    url = `${WP_URL}/wp/v2/service/${data.id}`;
  } else if (action === "delete") {
    url = `${WP_URL}/wp/v2/service/${data.id}?force=true`;
    method = "DELETE";
  }

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: action === "delete" ? undefined : JSON.stringify(data),
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || `Failed to ${action} service`);
  }
  return result;
}

// Project Management
export async function manageProject(
  action: "create" | "update" | "delete",
  data: any,
  token?: string,
) {
  let url = `${WP_URL}/vmsoftsys/v1/projects/manage`;
  let method = "POST";

  if (action === "delete") {
    url = `${WP_URL}/vmsoftsys/v1/projects/delete/${data.id}`;
    method = "DELETE";
  }

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: action === "delete" ? undefined : JSON.stringify(data),
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || `Failed to ${action} project`);
  }
  return result;
}

// Team Member Management
export async function manageTeamMember(
  action: "create" | "update" | "delete",
  data: any,
  token?: string,
) {
  const url = `${WP_URL}/wp/v2/team_member${data.id ? `/${data.id}` : ""}`;
  const res = await fetch(url, {
    method: action === "delete" ? "DELETE" : "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body:
      action === "delete"
        ? undefined
        : JSON.stringify({
            status: "publish",
            ...data,
          }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || `Failed to ${action} team member`);
  }
  return res.json();
}

// Client Logo Management
export async function getClientLogos(token?: string) {
  const res = await fetch(
    `${WP_URL}/wp/v2/client?per_page=100&_embed&orderby=date&order=desc`,
    {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    },
  );
  if (!res.ok) return [];
  return res.json();
}

export async function manageClientLogo(
  action: "create" | "update" | "delete",
  data: any,
  token?: string,
) {
  const url = `${WP_URL}/wp/v2/client${data.id ? `/${data.id}` : ""}`;
  const res = await fetch(url, {
    method: action === "delete" ? "DELETE" : "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body:
      action === "delete"
        ? undefined
        : JSON.stringify({
            ...data,
            status: "publish",
          }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || `Failed to ${action} client logo`);
  }
  return res.json();
}

// Media Management
export async function getMedia(token?: string) {
  const res = await fetch(`${WP_URL}/wp/v2/media?per_page=100`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function uploadMedia(file: File, token?: string) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${WP_URL}/wp/v2/media`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || "Failed to upload media");
  }
  return result;
}

export async function getWorksheets(userId?: number, token?: string) {
  const url = `${WP_URL}/vmsoftsys/v1/worksheets${userId ? `?user_id=${userId}` : ""}`;
  console.log("[getWorksheets] Fetching:", url, "| token:", !!token);

  const res = await fetch(url, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
  });
  if (!res.ok) {
    console.error("[getWorksheets] Error:", res.status, res.statusText);
    return [];
  }
  const data = await res.json();
  console.log("[getWorksheets] Recieved data:", data);
  return data;
}

// Holiday Management
export async function getHolidays(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/holidays`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function addHoliday(
  data: { title: string; date: string },
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/holidays/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
    credentials: "include",
  });
  return res.json();
}

export async function deleteHoliday(id: number, token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/holidays/delete/${id}`, {
    method: "DELETE",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
  });
  return res.json();
}

// Weekend Configuration
export async function getWeekends() {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/weekends`);
  if (!res.ok) return { weekends: [0, 6], days: [] };
  return res.json();
}

export async function updateWeekends(weekends: number[], token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/weekends/update`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ weekends }),
    credentials: "include",
  });
  return res.json();
}

export async function getPendingApprovals(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/admin/approvals`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

// Achievements
export async function getAchievements(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/achievements`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function manageAchievement(
  action: "create" | "update",
  data: {
    id?: number;
    title: string;
    content: string;
    assigned_users: number[];
    featured_media?: number;
  },
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/achievements/manage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteAchievement(id: number, token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/achievements/delete/${id}`, {
    method: "DELETE",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.json();
}

// User Profile Update
export async function updateUserProfile(data: any, token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/users/update-profile`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

/**
 * LEAVE MANAGEMENT
 */
export async function getLeaves(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/leaves`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function applyLeave(
  data: {
    start_date: string;
    end_date: string;
    reason: string;
    leave_type: string;
  },
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/leaves/apply`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    console.error(`Apply Leave Failed: ${res.status} ${res.statusText}`, {
      url: `${WP_URL}/vmsoftsys/v1/leaves/apply`,
      error: errorData,
    });
    throw new Error(
      errorData.message || `Failed to apply for leave (Error ${res.status})`,
    );
  }

  return res.json();
}

export async function manageLeave(
  data: {
    id: number;
    action: "approve" | "reject" | "update";
    leave_type?: string;
    reason?: string;
  },
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/leaves/manage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || `Failed to ${data.action} leave`);
  }
  return result;
}

/**
 * ROLE MANAGEMENT
 */
export async function updateUserRole(
  userId: number | string,
  role: string,
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/users/update-role`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ user_id: userId, role }),
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || "Failed to update user role");
  }
  return result;
}

/**
 * TASK STATUS HISTORY
 */
export async function updateTaskStatus(
  taskId: number,
  status: string,
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/task/${taskId}/status`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ status }),
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || "Failed to update task status");
  }
  return result;
}

export async function getAllTaskHistory(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/tasks/history`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.json();
}

export async function getTaskHistory(taskId: number, token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/task/${taskId}/history`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.json();
}

/**
 * USER TASKS
 */
export async function getUserTasks(userId?: number | string, token?: string) {
  const url = `${WP_URL}/vmsoftsys/v1/user-tasks${userId ? `?user_id=${userId}` : ""}`;
  const res = await fetch(url, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

/**
 * CONTACT FORM SUBMISSIONS
 */
export async function getContactSubmissions(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/contact/submissions`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function deleteContactSubmission(id: number, token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/contact/delete/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to delete submission");
  }
  return res.json();
}

/**
 * KYC (Know Your Customer)
 */
export async function getMyKYC(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/kyc/my-details`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function updateKYC(formData: FormData, token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/kyc/update`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to update KYC");
  }
  return res.json();
}

export async function getAdminKYCList(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/admin/kyc-list`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function toggleExEmployee(id: number, status: boolean, token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/admin/employees/toggle-ex/${id}?status=${status ? 1 : 0}`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to toggle employee status");
  }
  return res.json();
}

/**
 * SECURITY CODES
 */
export async function getSecurityCodes(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/admin/security-codes/`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return { active: [], used: [] };
  return res.json();
}

export async function generateSecurityCodes(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/admin/security-codes/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.json();
}

/**
 * OFFER LETTERS
 */
export async function getOfferLetters(token?: string) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/offer-letters`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function saveOfferLetter(
  data: { title: string; content: string; email: string },
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/offer-letters/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function sendOfferLetterEmail(
  data: { name: string; email: string; content: string },
  token?: string,
) {
  const res = await fetch(`${WP_URL}/vmsoftsys/v1/offer-letters/send-email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

/**
 * JOB APPLICANTS
 */
export async function getJobApplicants(jobId?: number, token?: string) {
  const url = `${WP_URL}/vmsoftsys/v1/jobs/applicants${jobId ? `?job_id=${jobId}` : ""}`;
  const res = await fetch(url, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return [];
  return res.json();
}
