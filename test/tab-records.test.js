import test from "node:test";
import assert from "node:assert/strict";
import {solve} from "../tools/witnesses.mjs";
import {completedCount} from "../dist/src/save.js";
import * as storage from "../dist/src/storage.js";

test("durable wins survive independent tabs and clearing doesn't resurrect old records", () => {
  const values = new Map();
  const device = {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  const a = storage.openVault(device), b = storage.openVault(device);
  assert.ok(a.save(solve(1).state).ok);
  const next = b.save(solve(2).state);
  assert.equal(completedCount(next.records),2);
  assert.equal(completedCount(storage.loadSave(device).records),2);
  assert.ok(storage.clearSave(device));
  const result = a.save(solve("intro").state);
  assert.equal(completedCount(result.records),0);
  device.setItem(storage.SAVE_KEY,"unsupported");
  assert.equal(b.save(solve(2).state).ok,false);
  assert.equal(device.getItem(storage.SAVE_KEY),"unsupported");
});

test("clear confirmation includes unrecognized saves and cannot delete a replacement", () => {
  const data=new Map([[storage.SAVE_KEY,"unknown-v1"]]);
  const device={getItem:key=>data.get(key)??null,removeItem:key=>data.delete(key)};
  const vault=storage.openVault(device);
  const remove=vault.prepareClear();
  data.set(storage.SAVE_KEY,"unknown-v2");
  assert.equal(remove(),"changed");
  assert.equal(data.get(storage.SAVE_KEY),"unknown-v2");
  assert.equal(vault.prepareClear()(),"cleared");
  assert.equal(storage.openVault(null).prepareClear()(),"unavailable");
});
