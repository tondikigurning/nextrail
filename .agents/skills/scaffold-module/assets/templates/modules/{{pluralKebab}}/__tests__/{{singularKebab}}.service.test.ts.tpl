// @gen-module-todo: cover the requested fields in service tests.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PgDialect } from "drizzle-orm/pg-core";
import type { SQL } from "drizzle-orm";

const mocks = vi.hoisted(() => {
  const returning = vi.fn();
  const where = vi.fn((condition: SQL | undefined) => {
    void condition;
    return { returning, limit: returning, orderBy: returning };
  });
  const set = vi.fn(() => ({ where }));
  const values = vi.fn(() => ({ returning }));
  return {
    returning,
    where,
    set,
    values,
    db: {
      select: vi.fn(() => ({ from: () => ({ where }) })),
      insert: vi.fn(() => ({ values })),
      update: vi.fn(() => ({ set })),
      delete: vi.fn(() => ({ where })),
    },
  };
});

vi.mock("@/lib/db", () => ({ db: mocks.db }));

import { {{singularCamel}}Service } from "../services/{{singularKebab}}.service";

const owner = "01900000-0000-7000-8000-000000000011";
const id = "01900000-0000-7000-8000-000000000012";
const input = { title: "Example", scaffoldDescription: "Details", scaffoldUrl: "https://example.test/source" };
const row = { ...input, id, userId: owner, createdAt: new Date(), updatedAt: new Date() };
const found = { ok: true, data: row };
const missing = { ok: false, error: "NOT_FOUND" };

function expectOwnerPredicate(recordId?: string) {
  const predicate = mocks.where.mock.calls.at(-1)?.[0];
  if (!predicate) throw new Error("Expected an ownership predicate");
  const query = new PgDialect({ casing: "snake_case" }).sqlToQuery(predicate);
  expect(query.sql).toContain('"user_id"');
  expect(query.params).toContain(owner);
  if (recordId) {
    expect(query.sql).toContain('"id"');
    expect(query.params).toContain(recordId);
  }
}

describe("{{singularLabel}} service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.returning.mockResolvedValue([row]);
  });

  it("should scope the list to the owner when records are requested", async () => {
    expect(await {{singularCamel}}Service.list(owner)).toEqual({ ok: true, data: [row] });
    expectOwnerPredicate();
  });

  it("should assign ownership when a record is created", async () => {
    const supplied = { ...input, userId: "other" };
    expect(await {{singularCamel}}Service.create(owner, supplied)).toEqual(found);
    expect(mocks.values).toHaveBeenCalledWith({ ...input, userId: owner });
  });

  it("should scope operations to the record and owner when reading, updating, or deleting", async () => {
    expect(await {{singularCamel}}Service.get(owner, id)).toEqual(found);
    expectOwnerPredicate(id);
    const supplied = { ...input, id, userId: "other" };
    expect(await {{singularCamel}}Service.update(owner, supplied)).toEqual(found);
    expectOwnerPredicate(id);
    expect(mocks.set).toHaveBeenCalledWith(input);
    expect(await {{singularCamel}}Service.delete(owner, id)).toEqual(found);
    expectOwnerPredicate(id);
  });

  it("should return NOT_FOUND when the record does not exist or belongs to someone else", async () => {
    mocks.returning.mockResolvedValue([]);
    expect(await {{singularCamel}}Service.get(owner, id)).toEqual(missing);
    expect(await {{singularCamel}}Service.update(owner, { ...input, id })).toEqual(missing);
    expect(await {{singularCamel}}Service.delete(owner, id)).toEqual(missing);
  });
});
