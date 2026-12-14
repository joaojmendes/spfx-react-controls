import { describe, expect, it } from 'vitest';
import { findActiveMention, getOptionId } from './Mensions.helpers';

describe('findActiveMention', () => {
  it('returns undefined for an empty value', () => {
    expect(findActiveMention('', ['@'])).toBeUndefined();
  });

  it('returns undefined when no trigger character is present', () => {
    expect(findActiveMention('hello world', ['@'])).toBeUndefined();
  });

  it('detects a mention at the start of the value', () => {
    expect(findActiveMention('@ann', ['@'])).toEqual({
      mentionChar: '@',
      query: 'ann',
      start: 0,
    });
  });

  it('detects a mention preceded by whitespace', () => {
    expect(findActiveMention('hello @ann', ['@'])).toEqual({
      mentionChar: '@',
      query: 'ann',
      start: 6,
    });
  });

  it('returns an empty query right after the trigger character', () => {
    expect(findActiveMention('hello @', ['@'])).toEqual({
      mentionChar: '@',
      query: '',
      start: 6,
    });
  });

  it('ignores a trigger character embedded in a word', () => {
    expect(findActiveMention('mail@ann', ['@'])).toBeUndefined();
  });

  it('ignores a completed mention followed by whitespace', () => {
    expect(findActiveMention('@ann smith', ['@'])).toBeUndefined();
  });

  it('picks the most recent trigger when several are present', () => {
    expect(findActiveMention('@ann and #tag', ['@', '#'])).toEqual({
      mentionChar: '#',
      query: 'tag',
      start: 9,
    });
  });

  it('supports multi-character trigger tokens', () => {
    expect(findActiveMention('hello @@ann', ['@@'])).toEqual({
      mentionChar: '@@',
      query: 'ann',
      start: 6,
    });
  });

  it('skips empty trigger characters', () => {
    expect(findActiveMention('@ann', ['', '@'])).toEqual({
      mentionChar: '@',
      query: 'ann',
      start: 0,
    });
  });
});

describe('getOptionId', () => {
  it('builds a stable, unique option id', () => {
    expect(getOptionId('list', 'user-1')).toBe('list-option-user-1');
  });
});
