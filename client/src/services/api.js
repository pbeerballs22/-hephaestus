const API_BASE = process.env.REACT_APP_API_URL || '/api';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  const res = await fetch(url, config);
  const json = await res.json();

  if (!res.ok) {
    const err = new Error(json.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.body = json;
    throw err;
  }

  return json;
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
export const configApi = {
  get: () => request('/config'),
};

// ---------------------------------------------------------------------------
// Knowledge Base
// ---------------------------------------------------------------------------
export const knowledgeBaseApi = {
  list: (params) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/knowledge-base${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request(`/knowledge-base/${id}`),
  create: (data) => request('/knowledge-base', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/knowledge-base/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/knowledge-base/${id}`, { method: 'DELETE' }),
};

// ---------------------------------------------------------------------------
// Training Materials
// ---------------------------------------------------------------------------
export const trainingMaterialsApi = {
  list: (params) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/training-materials${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request(`/training-materials/${id}`),
  create: (data) => request('/training-materials', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/training-materials/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/training-materials/${id}`, { method: 'DELETE' }),
};

// ---------------------------------------------------------------------------
// Sierra Flows
// ---------------------------------------------------------------------------
export const sierraFlowsApi = {
  list: (params) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/sierra-flows${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request(`/sierra-flows/${id}`),
  create: (data) => request('/sierra-flows', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/sierra-flows/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/sierra-flows/${id}`, { method: 'DELETE' }),
};

// ---------------------------------------------------------------------------
// WFM Projections
// ---------------------------------------------------------------------------
export const wfmProjectionsApi = {
  get: () => request('/wfm-projections'),
  update: (data) => request('/wfm-projections', { method: 'PUT', body: JSON.stringify(data) }),
};

// ---------------------------------------------------------------------------
// Analyses
// ---------------------------------------------------------------------------
export const analysesApi = {
  run: (prdText) => request('/analyses', { method: 'POST', body: JSON.stringify({ prdText }) }),
  list: () => request('/analyses'),
  get: (id) => request(`/analyses/${id}`),
  delete: (id) => request(`/analyses/${id}`, { method: 'DELETE' }),
};
