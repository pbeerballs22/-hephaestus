/**
 * In-memory data store for Hephaestus.
 *
 * Each collection is a simple Map keyed by id.  Every public method returns
 * plain objects so the transport layer (Express routes) can JSON-serialise
 * them without ceremony.
 *
 * To migrate to a real database later, replace this module with one that
 * exposes the same async interface (getAll, getById, create, update, delete)
 * backed by your ORM / driver of choice.
 */

class Store {
  constructor() {
    this.collections = {};
  }

  _ensure(name) {
    if (!this.collections[name]) {
      this.collections[name] = new Map();
    }
    return this.collections[name];
  }

  // ---------------------------------------------------------------------------
  // CRUD helpers
  // ---------------------------------------------------------------------------

  getAll(collection) {
    return [...this._ensure(collection).values()];
  }

  getById(collection, id) {
    return this._ensure(collection).get(id) || null;
  }

  create(collection, record) {
    const col = this._ensure(collection);
    if (!record.id) throw new Error('Record must have an id');
    col.set(record.id, { ...record });
    return { ...record };
  }

  update(collection, id, patch) {
    const col = this._ensure(collection);
    const existing = col.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...patch, id }; // id is immutable
    col.set(id, updated);
    return { ...updated };
  }

  delete(collection, id) {
    return this._ensure(collection).delete(id);
  }

  // ---------------------------------------------------------------------------
  // Bulk helpers
  // ---------------------------------------------------------------------------

  bulkCreate(collection, records) {
    return records.map((r) => this.create(collection, r));
  }

  query(collection, filterFn) {
    return this.getAll(collection).filter(filterFn);
  }

  count(collection) {
    return this._ensure(collection).size;
  }

  clear(collection) {
    this._ensure(collection).clear();
  }
}

// Singleton – shared across the entire server process
const store = new Store();

module.exports = store;
