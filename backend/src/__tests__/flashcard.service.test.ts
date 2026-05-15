import { Pool } from 'pg';

const testPool = new Pool({
  user: 'postgres', host: 'localhost', database: 'postgres',
  password: '12345', port: 5432,
});

jest.mock('../config/database', () => {
  const { Pool } = require('pg');
  const p = new Pool({
    user: 'postgres', host: 'localhost', database: 'postgres',
    password: '12345', port: 5432,
  });
  return {
    query: (text: string, params?: any[]) => p.query(text, params),
    __esModule: true,
    default: p,
  };
});

import { FlashcardService } from '../services/flashcard.service';
import { FlashcardDeckService } from '../services/flashcard.deck.service';

let testUserId: number;
let testDeckId: number;
let testFlashcardIds: number[] = [];

beforeAll(async () => {
  // Tạo user test
  const uRes = await testPool.query(
    `INSERT INTO "user" (user_name,email,password_hash,role_id,available)
     VALUES ($1,$2,$3,$4,$5) RETURNING user_id`,
    ['FC IntTest User', 'fc_inttest@test.com', 'pwd', 1, true]
  );
  testUserId = uRes.rows[0].user_id;

  // Tạo deck test
  const dRes = await testPool.query(
    `INSERT INTO flashcard_deck (title, description, user_id)
     VALUES ($1,$2,$3) RETURNING flashcard_deck_id`,
    ['IntTest Deck', 'Integration test deck', testUserId]
  );
  testDeckId = dRes.rows[0].flashcard_deck_id;

  // Tạo 5 flashcards mẫu
  for (let i = 0; i < 5; i++) {
    const fRes = await testPool.query(
      `INSERT INTO flashcard (front, back, example, status, flashcard_deck_id)
       VALUES ($1,$2,$3,$4,$5) RETURNING flashcard_id`,
      [`Front ${i}`, `Back ${i}`, `Example ${i}`, i < 3 ? 'pending' : 'done', testDeckId]
    );
    testFlashcardIds.push(fRes.rows[0].flashcard_id);
  }
});

afterAll(async () => {
  await testPool.query('DELETE FROM flashcard WHERE flashcard_deck_id = $1', [testDeckId]);
  await testPool.query('DELETE FROM flashcard_deck WHERE flashcard_deck_id = $1', [testDeckId]);
  // Cleanup thêm deck tạo bởi test
  await testPool.query('DELETE FROM flashcard_deck WHERE title LIKE $1', ['IntTest%']);
  // Xóa user sau cùng (để sau cùng ở file cuối nếu cần, nhưng tạm xóa ở đây)
});

// ==================================================
// FlashcardService.add — 8 tests (FC-01 → FC-08)
// ==================================================

describe('[Integration] FlashcardService.add', () => {

  test('FC-01: add flashcard successfully when deck has room', async () => {
    const result = await FlashcardService.add({
      front: 'Apple', back: 'Táo', example: 'I eat an apple', flashcard_deck_id: testDeckId,
    } as any);
    expect(result).not.toBeNull();
    expect(result!.front).toBe('Apple');
    expect(result!.back).toBe('Táo');
    // Verify in DB
    const verify = await testPool.query(
      'SELECT * FROM flashcard WHERE flashcard_id = $1', [result!.flashcard_id]
    );
    expect(verify.rows.length).toBe(1);
  });

  test('FC-02: add when deck has 49 cards succeeds (50th card)', async () => {
    // Tạo deck riêng và insert 49 cards
    const deckRes = await testPool.query(
      `INSERT INTO flashcard_deck (title, description, user_id)
       VALUES ($1,$2,$3) RETURNING flashcard_deck_id`,
      ['IntTest Deck 49', 'Test 49 cards', testUserId]
    );
    const deck49Id = deckRes.rows[0].flashcard_deck_id;
    for (let i = 0; i < 49; i++) {
      await testPool.query(
        `INSERT INTO flashcard (front, back, flashcard_deck_id) VALUES ($1,$2,$3)`,
        [`Card${i}`, `Back${i}`, deck49Id]
      );
    }
    // Card thứ 50 — nên thành công
    const result = await FlashcardService.add({
      front: 'Card50', back: 'Back50', flashcard_deck_id: deck49Id,
    } as any);
    expect(result).not.toBeNull();
    // Cleanup
    await testPool.query('DELETE FROM flashcard WHERE flashcard_deck_id=$1', [deck49Id]);
    await testPool.query('DELETE FROM flashcard_deck WHERE flashcard_deck_id=$1', [deck49Id]);
  });

  test('FC-03: add when deck has 50 cards returns null (at limit)', async () => {
    const deckRes = await testPool.query(
      `INSERT INTO flashcard_deck (title,description,user_id) VALUES ($1,$2,$3) RETURNING flashcard_deck_id`,
      ['IntTest Deck 50', 'Test 50 cards', testUserId]
    );
    const deck50Id = deckRes.rows[0].flashcard_deck_id;
    for (let i = 0; i < 50; i++) {
      await testPool.query(
        `INSERT INTO flashcard (front,back,flashcard_deck_id) VALUES ($1,$2,$3)`,
        [`Card${i}`, `Back${i}`, deck50Id]
      );
    }
    const result = await FlashcardService.add({
      front: 'Card51', back: 'Over', flashcard_deck_id: deck50Id,
    } as any);
    expect(result).toBeNull();
    await testPool.query('DELETE FROM flashcard WHERE flashcard_deck_id=$1', [deck50Id]);
    await testPool.query('DELETE FROM flashcard_deck WHERE flashcard_deck_id=$1', [deck50Id]);
  });

  test('FC-04: add when deck has 51 cards returns null (over limit)', async () => {
    const deckRes = await testPool.query(
      `INSERT INTO flashcard_deck (title,description,user_id) VALUES ($1,$2,$3) RETURNING flashcard_deck_id`,
      ['IntTest Deck 51', 'Test 51 cards', testUserId]
    );
    const deck51Id = deckRes.rows[0].flashcard_deck_id;
    for (let i = 0; i < 51; i++) {
      await testPool.query(
        `INSERT INTO flashcard (front,back,flashcard_deck_id) VALUES ($1,$2,$3)`,
        [`Card${i}`, `Back${i}`, deck51Id]
      );
    }
    const result = await FlashcardService.add({
      front: 'Card52', back: 'Over', flashcard_deck_id: deck51Id,
    } as any);
    expect(result).toBeNull();
    await testPool.query('DELETE FROM flashcard WHERE flashcard_deck_id=$1', [deck51Id]);
    await testPool.query('DELETE FROM flashcard_deck WHERE flashcard_deck_id=$1', [deck51Id]);
  });

  // ★ BUG-5: add() không dùng BEGIN/COMMIT -> race condition
  test('FC-05: [BUG-5] Missing transaction BEGIN/COMMIT -> race condition', async () => {
    const pg = require('pg');
    const querySpy = jest.spyOn(pg.Client.prototype, 'query');

    const result = await FlashcardService.add({
      front: 'Race', back: 'R1', example: '', flashcard_deck_id: testDeckId
    } as any);

    const queries = querySpy.mock.calls.map(call => String(call[0]).trim().toUpperCase());
    const hasBegin = queries.some(q => q === 'BEGIN');

    expect(hasBegin).toBe(true);

    querySpy.mockRestore();
  });

  test('FC-06: add with 1-char front succeeds', async () => {
    const result = await FlashcardService.add({
      front: 'A', back: 'B', example: '', flashcard_deck_id: testDeckId,
    } as any);
    expect(result).not.toBeNull();
    expect(result!.front).toBe('A');
  });

  test('FC-07: add with non-existent deck_id returns null (FK violation)', async () => {
    const result = await FlashcardService.add({
      front: 'X', back: 'Y', flashcard_deck_id: 9999999,
    } as any);
    expect(result).toBeNull();
  });

  test('FC-08: add with null back succeeds (nullable column)', async () => {
    const result = await FlashcardService.add({
      front: 'Hello', back: null, example: null, flashcard_deck_id: testDeckId,
    } as any);
    expect(result).not.toBeNull();
    expect(result!.back).toBeNull();
  });
});

// ==================================================
// FlashcardService.update — 4 tests (FC-09 → FC-12)
// ==================================================

describe('[Integration] FlashcardService.update', () => {

  test('FC-09: update front and back successfully', async () => {
    const result = await FlashcardService.update(testFlashcardIds[0], {
      front: 'New Front', back: 'New Back',
    });
    expect(result).not.toBeNull();
    expect(result!.front).toBe('New Front');
    expect(result!.back).toBe('New Back');
    // Verify in DB
    const verify = await testPool.query(
      'SELECT front,back FROM flashcard WHERE flashcard_id=$1', [testFlashcardIds[0]]
    );
    expect(verify.rows[0].front).toBe('New Front');
  });

  test('FC-10: update with empty data returns null', async () => {
    const result = await FlashcardService.update(testFlashcardIds[0], {});
    expect(result).toBeNull();
  });

  test('FC-11: update non-existent flashcard returns null', async () => {
    const result = await FlashcardService.update(9999999, { front: 'Test' });
    expect(result).toBeNull();
  });

  // ★ BUG-4: SQL injection qua object key names
  test('FC-12: [BUG-4] update should reject malicious key names (SQL injection)', async () => {
    const maliciousData = { "front; DROP TABLE flashcard--": "malicious" } as any;
    // BUG: key interpolate trực tiếp → SQL injection
    // Trong integration test: PostgreSQL có thể reject SQL syntax error
    try {
      await FlashcardService.update(testFlashcardIds[0], maliciousData);
    } catch (e: any) {
      // Nếu throw error → OK, nhưng không được là lỗi cú pháp SQL do bị SQL Injection
      expect(e.message).not.toMatch(/syntax error/i);
    }
    // Verify table vẫn tồn tại
    const verify = await testPool.query('SELECT COUNT(*) FROM flashcard');
    expect(parseInt(verify.rows[0].count)).toBeGreaterThan(0);
  });
});

// ==================================================
// FlashcardService.remove — 2 tests (FC-13 → FC-14)
// ==================================================

describe('[Integration] FlashcardService.remove', () => {

  test('FC-13: remove existing flashcard returns true', async () => {
    // Tạo card tạm để xóa
    const r = await testPool.query(
      `INSERT INTO flashcard (front,back,flashcard_deck_id) VALUES ($1,$2,$3) RETURNING flashcard_id`,
      ['TempDelete', 'Del', testDeckId]
    );
    const tempId = r.rows[0].flashcard_id;
    expect(await FlashcardService.remove(tempId)).toBe(true);
    const verify = await testPool.query('SELECT * FROM flashcard WHERE flashcard_id=$1', [tempId]);
    expect(verify.rows.length).toBe(0);
  });

  test('FC-14: remove non-existent flashcard returns false', async () => {
    expect(await FlashcardService.remove(9999999)).toBe(false);
  });
});

// ==================================================
// FlashcardService.quizFlashcard — 4 tests (FC-15 → FC-18)
// ==================================================

describe('[Integration] FlashcardService.quizFlashcard', () => {

  test('FC-15: quizFlashcard returns only pending/miss/null cards', async () => {
    const result = await FlashcardService.quizFlashcard(testDeckId);
    result.forEach(card => {
      expect(['pending', 'miss', null]).toContain(card.status);
    });
    // Không có card 'done' nào
    const doneCards = result.filter(c => c.status === 'done');
    expect(doneCards.length).toBe(0);
  });

  test('FC-16: quizFlashcard enforces LIMIT 20', async () => {
    const result = await FlashcardService.quizFlashcard(testDeckId);
    expect(result.length).toBeLessThanOrEqual(20);
  });

  test('FC-17: quizFlashcard with empty deck returns []', async () => {
    // Tạo deck rỗng
    const emptyDeck = await testPool.query(
      `INSERT INTO flashcard_deck (title,description,user_id) VALUES ($1,$2,$3) RETURNING flashcard_deck_id`,
      ['IntTest Empty', 'Empty deck', testUserId]
    );
    const emptyId = emptyDeck.rows[0].flashcard_deck_id;
    const result = await FlashcardService.quizFlashcard(emptyId);
    expect(result).toEqual([]);
    await testPool.query('DELETE FROM flashcard_deck WHERE flashcard_deck_id=$1', [emptyId]);
  });

  test('FC-18: quizFlashcard with all-done deck returns empty', async () => {
    // Tạo deck với tất cả card done
    const doneDeck = await testPool.query(
      `INSERT INTO flashcard_deck (title,description,user_id) VALUES ($1,$2,$3) RETURNING flashcard_deck_id`,
      ['IntTest AllDone', 'All done', testUserId]
    );
    const doneId = doneDeck.rows[0].flashcard_deck_id;
    await testPool.query(
      `INSERT INTO flashcard (front,back,status,flashcard_deck_id) VALUES ($1,$2,$3,$4)`,
      ['Done1', 'D1', 'done', doneId]
    );
    const result = await FlashcardService.quizFlashcard(doneId);
    expect(result).toEqual([]);
    await testPool.query('DELETE FROM flashcard WHERE flashcard_deck_id=$1', [doneId]);
    await testPool.query('DELETE FROM flashcard_deck WHERE flashcard_deck_id=$1', [doneId]);
  });
});

// ==================================================
// FlashcardService.reviewFlashcard — 3 tests (FC-19 → FC-21)
// ==================================================

describe('[Integration] FlashcardService.reviewFlashcard', () => {

  test('FC-19: reviewFlashcard returns all cards regardless of status', async () => {
    const result = await FlashcardService.reviewFlashcard(testDeckId);
    // Phải có cả pending lẫn done
    const statuses = result.map(c => c.status);
    expect(result.length).toBeGreaterThan(0);
  });

  test('FC-20: reviewFlashcard enforces LIMIT 20', async () => {
    const result = await FlashcardService.reviewFlashcard(testDeckId);
    expect(result.length).toBeLessThanOrEqual(20);
  });

  test('FC-21: reviewFlashcard with empty deck returns []', async () => {
    const emptyDeck = await testPool.query(
      `INSERT INTO flashcard_deck (title,description,user_id) VALUES ($1,$2,$3) RETURNING flashcard_deck_id`,
      ['IntTest Empty Review', 'Empty', testUserId]
    );
    const emptyId = emptyDeck.rows[0].flashcard_deck_id;
    expect(await FlashcardService.reviewFlashcard(emptyId)).toEqual([]);
    await testPool.query('DELETE FROM flashcard_deck WHERE flashcard_deck_id=$1', [emptyId]);
  });
});

// ==================================================
// FlashcardService.submitFlashcard — 4 tests (FC-22 → FC-25)
// ==================================================

describe('[Integration] FlashcardService.submitFlashcard', () => {

  let submitCardIds: number[] = [];
  let submitDeckId: number;

  beforeAll(async () => {
    const dRes = await testPool.query(
      `INSERT INTO flashcard_deck (title,description,user_id) VALUES ($1,$2,$3) RETURNING flashcard_deck_id`,
      ['IntTest Submit', 'Submit test', testUserId]
    );
    submitDeckId = dRes.rows[0].flashcard_deck_id;
    for (let i = 0; i < 5; i++) {
      const r = await testPool.query(
        `INSERT INTO flashcard (front,back,status,flashcard_deck_id) VALUES ($1,$2,$3,$4) RETURNING flashcard_id`,
        [`Submit${i}`, `S${i}`, 'pending', submitDeckId]
      );
      submitCardIds.push(r.rows[0].flashcard_id);
    }
  });

  afterAll(async () => {
    await testPool.query('DELETE FROM flashcard WHERE flashcard_deck_id=$1', [submitDeckId]);
    await testPool.query('DELETE FROM flashcard_deck WHERE flashcard_deck_id=$1', [submitDeckId]);
  });

  test('FC-22: submitFlashcard updates both correct and miss statuses', async () => {
    await FlashcardService.submitFlashcard(
      [submitCardIds[0], submitCardIds[1]],
      [submitCardIds[2]]
    );
    const correct = await testPool.query('SELECT status FROM flashcard WHERE flashcard_id=$1', [submitCardIds[0]]);
    const miss = await testPool.query('SELECT status FROM flashcard WHERE flashcard_id=$1', [submitCardIds[2]]);
    expect(correct.rows[0].status).toBe('done');
    expect(miss.rows[0].status).toBe('miss');
    // Reset
    await testPool.query(
      `UPDATE flashcard SET status='pending' WHERE flashcard_id = ANY($1)`, [submitCardIds]
    );
  });

  test('FC-23: submitFlashcard with empty correct only updates miss', async () => {
    await FlashcardService.submitFlashcard([], [submitCardIds[3]]);
    const miss = await testPool.query('SELECT status FROM flashcard WHERE flashcard_id=$1', [submitCardIds[3]]);
    expect(miss.rows[0].status).toBe('miss');
    await testPool.query(`UPDATE flashcard SET status='pending' WHERE flashcard_id=$1`, [submitCardIds[3]]);
  });

  test('FC-24: submitFlashcard with empty miss only updates correct', async () => {
    await FlashcardService.submitFlashcard([submitCardIds[4]], []);
    const done = await testPool.query('SELECT status FROM flashcard WHERE flashcard_id=$1', [submitCardIds[4]]);
    expect(done.rows[0].status).toBe('done');
    await testPool.query(`UPDATE flashcard SET status='pending' WHERE flashcard_id=$1`, [submitCardIds[4]]);
  });

  test('FC-25: submitFlashcard with both empty performs no changes', async () => {
    const before = await testPool.query(
      `SELECT status FROM flashcard WHERE flashcard_id=$1`, [submitCardIds[0]]
    );
    await FlashcardService.submitFlashcard([], []);
    const after = await testPool.query(
      `SELECT status FROM flashcard WHERE flashcard_id=$1`, [submitCardIds[0]]
    );
    expect(after.rows[0].status).toBe(before.rows[0].status);
  });
});

// ==================================================
// FlashcardDeckService — 5 tests (FC-26 → FC-30)
// ==================================================

describe('[Integration] FlashcardDeckService', () => {

  // ★ BUG-6: getAll gọi COMMIT mà không có BEGIN
  test('FC-26: [BUG-6] deck getAll — COMMIT without BEGIN vẫn hoạt động nhưng sai logic', async () => {
    const pg = require('pg');
    const spy = jest.spyOn(pg.Client.prototype, 'query');
    // Hàm vẫn chạy được vì PostgreSQL auto-commit, nhưng logic transaction sai
    const result = await FlashcardDeckService.getAll({ page: '1' });
    
    const calls = spy.mock.calls.map((c: any[]) => typeof c[0] === 'string' ? c[0] : c[0].text);
    const hasCommit = calls.some(sql => sql && sql.toUpperCase().includes('COMMIT'));
    const hasBegin = calls.some(sql => sql && sql.toUpperCase().includes('BEGIN'));
    
    if (hasCommit) {
      expect(hasBegin).toBe(true);
    }
    spy.mockRestore();

    expect(result).not.toBeNull();
    expect(result!.data).toBeDefined();
    expect(result!.totalPages).toBeGreaterThanOrEqual(0);
  });

  // ★ BUG-7: getAll mix pool.query và client.query
  test('FC-27: [BUG-7] deck getAll — data và count có thể inconsistent', async () => {
    const pool = require('../config/database').default;
    const spy = jest.spyOn(pool, 'query');
    const result = await FlashcardDeckService.getAll({ page: '1' });
    
    // Nếu dùng client đúng chuẩn transaction, thì pool.query không nên được gọi trực tiếp ở giữa
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();

    expect(result).not.toBeNull();
    // Verify: tổng data trên tất cả pages phải = totalPages * limit (xấp xỉ)
    const totalCount = await testPool.query('SELECT COUNT(*) FROM flashcard_deck');
    const expectedPages = Math.ceil(parseInt(totalCount.rows[0].count) / 11);
    expect(result!.totalPages).toBe(expectedPages);
  });

  // ★ BUG-8: getById gọi console.log() leak data
  test('FC-28: [BUG-8] deck getById should not console.log sensitive data', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    await FlashcardDeckService.getById(testDeckId);
    // BUG: console.log(result) được gọi → leak data
    expect(consoleSpy).not.toHaveBeenCalled(); // FAIL: console.log ĐÃ gọi
    consoleSpy.mockRestore();
  });

  test('FC-29: create deck with valid data succeeds', async () => {
    const result = await FlashcardDeckService.create({
      title: 'IntTest Created Deck', description: 'Test', user_id: testUserId,
    } as any);
    expect(result.title).toBe('IntTest Created Deck');
    expect(result.user_id).toBe(testUserId);
    // Verify in DB
    const verify = await testPool.query(
      'SELECT * FROM flashcard_deck WHERE flashcard_deck_id=$1',
      [result.flashcard_deck_id]
    );
    expect(verify.rows.length).toBe(1);
    // Cleanup
    await testPool.query('DELETE FROM flashcard_deck WHERE flashcard_deck_id=$1', [result.flashcard_deck_id]);
  });

  test('FC-30: remove existing deck returns true', async () => {
    const r = await testPool.query(
      `INSERT INTO flashcard_deck (title,description,user_id) VALUES ($1,$2,$3) RETURNING flashcard_deck_id`,
      ['IntTest TempDel', 'Del', testUserId]
    );
    const tempDeckId = r.rows[0].flashcard_deck_id;
    expect(await FlashcardDeckService.remove(tempDeckId)).toBe(true);
    const verify = await testPool.query(
      'SELECT * FROM flashcard_deck WHERE flashcard_deck_id=$1', [tempDeckId]
    );
    expect(verify.rows.length).toBe(0);
  });
});

afterAll(async () => {
  await testPool.query(`DELETE FROM "user" WHERE email = 'fc_inttest@test.com'`);
  await testPool.end();
});

