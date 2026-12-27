import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

const read = p => readFileSync(new URL('../'+p, import.meta.url));
const json = p => JSON.parse(read(p));
const pack = 'packs/hajimi-meme/';
const {manifest, memes} = json(pack+'memes.json');
const gallery = read('index.html').toString();

test('48 unique stickers and 6 moods across the gallery and pack', () => {
  assert.deepEqual(json(pack+'manifest.json'), manifest);
  assert.equal(manifest.id, 'hajimi-meme');
  assert.equal(manifest.count, 48);
  assert.equal(memes.length, manifest.count);
  for (const key of ['file_name', 'path', 'caption', 'file_hash']) {
    assert.equal(new Set(memes.map(m => m[key])).size, 48, key);
  }
  assert.deepEqual(new Set(memes.map(m=>m.tag)), new Set(['daily','happy','angry','sad','shy','confused']));
  for (const dir of ['stickers','hd']) {
    assert.equal(readdirSync(new URL('../'+dir,import.meta.url)).length,48);
  }
});
for (const m of memes) {
  test(m.file_name, () => {
    assert.match(m.file_name,/^[a-z]+\.webp$/);
    const slug = m.file_name.split('.')[0];
    assert.ok(gallery.includes(slug));
    assert.ok(m.keywords.includes('hajimi') && m.scene.length && m.caption);
    assert.equal(m.path, 'memes/'+m.tag+'/'+m.file_name);
    const data = read(pack+m.path);
    assert.equal(createHash('sha256').update(data).digest('hex').slice(0,16),m.file_hash);
    assert.equal(data.toString('ascii',8,12),'WEBP');
    for (const [dir,size] of [['stickers',148],['hd',320]]) {
      const img = read(dir+'/'+slug+'.png');
      assert.equal(img.toString('ascii',1,4),'PNG');
      assert.equal(img.readUInt32BE(16),size);
      assert.equal(img.readUInt32BE(20),size);
      assert.equal(img[25],6,'RGBA');
    }
  });
}
