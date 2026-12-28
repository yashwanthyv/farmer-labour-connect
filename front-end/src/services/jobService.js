import api from "./api";

export const createJob = async (jobData) => {
  const response = await api.post("create-job/", jobData);
  return response.data;
};

export const getMyJobs = async () => {
  const response = await api.get("my-jobs/");
  return response.data;
};

export const getJobs = async (filters = {}) => {
  const response = await api.get("jobs/", {
    params: filters,
  });
  return response.data;
};

export const updateJob = async (jobId, jobData) => {
  const response = await api.patch(
    `update-job/${jobId}/`,
    jobData
  );
  return response.data;
};

export const deleteJob = async (jobId) => {
  const response = await api.delete(`delete-job/${jobId}/`);
  return response.data;
};

export const applyJob = async (jobId) => {
  const response = await api.post(`apply-job/${jobId}/`);
  return response.data;
};