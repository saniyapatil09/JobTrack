import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Job from "../models/Job.js";
import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob
} from "../controllers/jobController.js";
import { errorHandler } from "../middleware/errorMiddleware.js";

const mockResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  }
});

test("createJob creates a job and returns 201", async () => {
  const originalCreate = Job.create;
  const createdJob = { id: "job-1", company: "Acme", role: "Engineer" };
  Job.create = async (payload) => {
    assert.deepEqual(payload, { company: "Acme", role: "Engineer" });
    return createdJob;
  };

  try {
    const res = mockResponse();
    let nextError;

    await createJob(
      { body: { company: "Acme", role: "Engineer" } },
      res,
      (error) => {
        nextError = error;
      }
    );

    assert.equal(nextError, undefined);
    assert.equal(res.statusCode, 201);
    assert.deepEqual(res.body, { success: true, data: createdJob });
  } finally {
    Job.create = originalCreate;
  }
});

test("getJobs returns jobs newest first", async () => {
  const originalFind = Job.find;
  const jobs = [{ company: "Acme" }];
  Job.find = () => ({
    sort: async (sort) => {
      assert.deepEqual(sort, { createdAt: -1 });
      return jobs;
    }
  });

  try {
    const res = mockResponse();

    await getJobs({}, res, () => {});

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { success: true, count: 1, data: jobs });
  } finally {
    Job.find = originalFind;
  }
});

test("getJobById rejects a malformed ID", async () => {
  const res = mockResponse();

  await getJobById({ params: { id: "invalid" } }, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { success: false, message: "Invalid job ID" });
});

test("getJobById returns 404 when a valid job ID does not exist", async () => {
  const originalFindById = Job.findById;
  Job.findById = async () => null;

  try {
    const res = mockResponse();
    const id = new mongoose.Types.ObjectId().toHexString();

    await getJobById({ params: { id } }, res, () => {});

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, { success: false, message: "Job not found" });
  } finally {
    Job.findById = originalFindById;
  }
});

test("updateJob runs model validators and returns the updated job", async () => {
  const originalUpdate = Job.findByIdAndUpdate;
  const updatedJob = { id: "job-1", status: "Interview" };
  Job.findByIdAndUpdate = async (id, payload, options) => {
    assert.equal(typeof id, "string");
    assert.deepEqual(payload, { status: "Interview" });
    assert.deepEqual(options, { new: true, runValidators: true });
    return updatedJob;
  };

  try {
    const res = mockResponse();
    const id = new mongoose.Types.ObjectId().toHexString();

    await updateJob(
      { params: { id }, body: { status: "Interview" } },
      res,
      () => {}
    );

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { success: true, data: updatedJob });
  } finally {
    Job.findByIdAndUpdate = originalUpdate;
  }
});

test("deleteJob rejects a malformed ID", async () => {
  const res = mockResponse();

  await deleteJob({ params: { id: "invalid" } }, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { success: false, message: "Invalid job ID" });
});

test("deleteJob returns 404 when a valid job ID does not exist", async () => {
  const originalDelete = Job.findByIdAndDelete;
  Job.findByIdAndDelete = async () => null;

  try {
    const res = mockResponse();
    const id = new mongoose.Types.ObjectId().toHexString();

    await deleteJob({ params: { id } }, res, () => {});

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, { success: false, message: "Job not found" });
  } finally {
    Job.findByIdAndDelete = originalDelete;
  }
});

test("errorHandler maps Mongoose validation errors to 400", async () => {
  const invalidJob = new Job({ role: "Engineer", company: "A" });
  let validationError;

  try {
    await invalidJob.validate();
  } catch (error) {
    validationError = error;
  }

  const res = mockResponse();
  errorHandler(validationError, {}, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.equal(res.body.message, "Validation failed");
  assert.equal(res.body.errors.company, "Company name must be at least 2 characters");
});
