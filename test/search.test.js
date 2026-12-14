import {test} from 'node:test';
import assert from 'node:assert/strict';
import {searchKey, findMatches} from '../index.js';

test('harakat and tatweel', () => assert.equal(searchKey('أَحْـمَدُ'), 'احمد'));
test('combining and precomposed hamza agree', () => {
  assert.equal(searchKey('ا\u0654مر'), searchKey('أمر'));
  assert.equal(searchKey('إملاء', {foldAlef:false}), 'إملاء');
});
test('preserves distinctions by default', () => {
  assert.notEqual(searchKey('على'),searchKey('علي'));
  assert.equal(searchKey('على',{foldMaqsura:true}),'علي');
  assert.notEqual(searchKey('مدرسة'), searchKey('مدرسه'));
  assert.notEqual(searchKey('سؤال'), searchKey('سوال'));
});
test('Arabic and Persian numbers can be folded or preserved', () => {
  assert.equal(searchKey('٠١٢٣٤٥٦٧٨٩ ۰۱۲۳۴۵۶۷۸۹'),'0123456789 0123456789');
  assert.equal(searchKey('١',{digits:false}),'١');
});
test('maps graphemes to original UTF-16 positions after emoji', () => {
  const input = '🌙 أَحْمَدُ';
  assert.deepEqual(findMatches(input,'احمد'), [{start:3,end:input.length,text:'أَحْمَدُ'}]);
});
test('preserves original whitespace and letters in results', () => {
  assert.equal(findMatches('  سِعر\t  ١٢ SAR  ', 'سعر 12 sar')[0].text,'سِعر\t  ١٢ SAR');
});
test('lam alef ligature maps to one original character', () => {
  assert.equal(searchKey('ﻻ'), 'لا');
  assert.deepEqual(findMatches('ﻻ','لا'),[{start:0,end:1,text:'ﻻ'}]);
});
test('skips empty normalized queries', () => {
  for (const q of ['', '  ', 'ــ', 'َ']) assert.deepEqual(findMatches('كتاب',q),[]);
});
test('finds repeated literal matches without regex evaluation', () => {
  assert.deepEqual(findMatches('س.س.','س.').map(x=>x.start),[0,2]);
  assert.deepEqual(findMatches('abc','.*'),[]);
});
test('rejects non-string data', () => assert.throws(()=>searchKey(null),TypeError));
test('keeps accented Latin letters', () => assert.equal(searchKey(' CAFÉ  '),'café'));
