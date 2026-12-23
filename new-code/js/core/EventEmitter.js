export default class EventEmitter {
  constructor() {
    this.callbacks = { base: {} };
  }

  on(names, callback) {
    if (!names || typeof callback !== 'function') return this;
    const list = names.trim().replace(/[^a-zA-Z0-9 ,./]/g, '').replace(/[,/]+/g, ' ').split(' ');
    for (const raw of list) {
      const [value, ns = 'base'] = raw.split('.');
      if (!this.callbacks[ns]) this.callbacks[ns] = {};
      if (!this.callbacks[ns][value]) this.callbacks[ns][value] = [];
      this.callbacks[ns][value].push(callback);
    }
    return this;
  }

  off(names) {
    if (!names) return this;
    const list = names.trim().replace(/[^a-zA-Z0-9 ,./]/g, '').replace(/[,/]+/g, ' ').split(' ');
    for (const raw of list) {
      const [value, ns = 'base'] = raw.split('.');
      if (ns !== 'base' && value === '') {
        delete this.callbacks[ns];
      } else if (ns === 'base') {
        for (const n in this.callbacks) {
          if (this.callbacks[n]?.[value]) {
            delete this.callbacks[n][value];
            if (Object.keys(this.callbacks[n]).length === 0) delete this.callbacks[n];
          }
        }
      } else if (this.callbacks[ns]?.[value]) {
        delete this.callbacks[ns][value];
        if (Object.keys(this.callbacks[ns]).length === 0) delete this.callbacks[ns];
      }
    }
    return this;
  }

  trigger(name, args = []) {
    if (!name) return undefined;
    const [value, ns = 'base'] = name.trim().replace(/[^a-zA-Z0-9 ,./]/g, '').replace(/[,/]+/g, ' ').split(' ')[0].split('.');
    let result;
    if (ns === 'base') {
      for (const n in this.callbacks) {
        const list = this.callbacks[n]?.[value];
        if (list) {
          for (const fn of list) {
            const r = fn.apply(this, args);
            if (result === undefined) result = r;
          }
        }
      }
    } else if (this.callbacks[ns]?.[value]) {
      for (const fn of this.callbacks[ns][value]) {
        const r = fn.apply(this, args);
        if (result === undefined) result = r;
      }
    }
    return result;
  }
}
