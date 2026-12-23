import test from "node:test";
import assert from "node:assert/strict";
import Job from "../models/Job.js";

const validJob = () => ({
  company: "Acme",
  role: "Software Engineer"
});

test("valid job application", async () => {
  const job = new Job(validJob());

  await assert.doesNotReject(job.validate());

  assert.equal(job.status, "Applied");
  assert.equal(job.jobType, "Full-time");
  assert.equal(job.location, "Not specified");
  assert.equal(job.notes, "");
  assert.ok(job.applicationDate instanceof Date);
  assert.ok(job.applicationDate.getTime() <= Date.now());
});

test("missing company name", async () => {
  const job = new Job({
    role: "Software Engineer"
  });

  await assert.rejects(job.validate(), (error) => {
    assert.equal(error.errors.company.kind, "required");
    assert.equal(error.errors.company.message, "Company name is required");
    return true;
  });
});

test("company name shorter than 2 characters", async () => {
  const job = new Job({
    ...validJob(),
    company: "A"
  });

  await assert.rejects(job.validate(), (error) => {
    assert.equal(error.errors.company.kind, "minlength");
    assert.equal(
      error.errors.company.message,
      "Company name must be at least 2 characters"
    );
    return true;
  });
});

test("role exceeding 100 characters", async () => {
  const job = new Job({
    ...validJob(),
    role: "R".repeat(101)
  });

  await assert.rejects(job.validate(), (error) => {
    assert.equal(error.errors.role.kind, "maxlength");
    assert.equal(
      error.errors.role.message,
      "Job role cannot exceed 100 characters"
    );
    return true;
  });
});

test("location exceeding 100 characters", async () => {
  const job = new Job({
    ...validJob(),
    location: "L".repeat(101)
  });

  await assert.rejects(job.validate(), (error) => {
    assert.equal(error.errors.location.kind, "maxlength");
    assert.equal(
      error.errors.location.message,
      "Location cannot exceed 100 characters"
    );
    return true;
  });
});

test("notes exceeding 1000 characters", async () => {
  const job = new Job({
    ...validJob(),
    notes: "N".repeat(1001)
  });

  await assert.rejects(job.validate(), (error) => {
    assert.equal(error.errors.notes.kind, "maxlength");
    assert.equal(
      error.errors.notes.message,
      "Notes cannot exceed 1000 characters"
    );
    return true;
  });
});

test("invalid application date", async () => {
  const job = new Job({
    ...validJob(),
    applicationDate: "not-a-date"
  });

  await assert.rejects(job.validate(), (error) => {
    assert.equal(error.errors.applicationDate.name, "CastError");
    assert.equal(error.errors.applicationDate.path, "applicationDate");
    assert.equal(error.errors.applicationDate.kind, "date");
    assert.match(
      error.errors.applicationDate.message,
      /Cast to date failed for value/i
    );
    return true;
  });
});

test("future application date", async () => {
  const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const job = new Job({
    ...validJob(),
    applicationDate: futureDate
  });

  await assert.rejects(job.validate(), (error) => {
    assert.equal(error.errors.applicationDate.kind, "user defined");
    assert.equal(
      error.errors.applicationDate.message,
      "Application date cannot be in the future"
    );
    return true;
  });
});

test("invalid status enum", async () => {
  const job = new Job({
    ...validJob(),
    status: "Pending"
  });

  await assert.rejects(job.validate(), (error) => {
    assert.equal(error.errors.status.kind, "enum");
    assert.match(
      error.errors.status.message,
      /`Pending` is not a valid enum value for path `status`/
    );
    return true;
  });
});

test("invalid jobType enum", async () => {
  const job = new Job({
    ...validJob(),
    jobType: "Contract"
  });

  await assert.rejects(job.validate(), (error) => {
    assert.equal(error.errors.jobType.kind, "enum");
    assert.match(
      error.errors.jobType.message,
      /`Contract` is not a valid enum value for path `jobType`/
    );
    return true;
  });
});
