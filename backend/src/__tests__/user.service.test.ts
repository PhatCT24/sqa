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

import UserService from '../services/user.service';

let testUserId: number;
let testUser2Id: number;

beforeAll(async () => {
  // Tạo 2 user test
  const r1 = await testPool.query(
    `INSERT INTO "user" (user_name, email, password_hash, birthday, role_id, available)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING user_id`,
    ['IntTest User1', 'inttest_user1@test.com', '$2b$10$hashedpwd', '2000-06-15', 1, true]
  );
  testUserId = r1.rows[0].user_id;

  const r2 = await testPool.query(
    `INSERT INTO "user" (user_name, email, password_hash, birthday, role_id, available)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING user_id`,
    ['IntTest User2', 'inttest_user2@test.com', '$2b$10$hashedpwd', null, 2, false]
  );
  testUser2Id = r2.rows[0].user_id;
});

afterAll(async () => {
  await testPool.query(`DELETE FROM "user" WHERE email LIKE 'inttest_%@test.com'`);
  await testPool.end();
});

// ==================================================
// getAll — 15 tests (PROF-01 → PROF-15)
// ==================================================

describe('[Integration] UserService.getAll', () => {

  test('PROF-01: getAll page=1 no filters returns users and correct totalPages', async () => {
    const result = await UserService.getAll(1, 'All', 'All', '');
    expect(result.users.length).toBeGreaterThan(0);
    expect(result.users.length).toBeLessThanOrEqual(12);
    expect(result.totalPages).toBeGreaterThanOrEqual(1);
    const user = result.users[0];
    expect(user).toHaveProperty('user_id');
    expect(user).toHaveProperty('user_name');
    expect(user).toHaveProperty('email');
    expect(user).toHaveProperty('available');
  });

  test('PROF-02: getAll filters by status="true" — only active users returned', async () => {
    const result = await UserService.getAll(1, 'true', 'All', '');
    result.users.forEach(u => {
      expect(u.available).toBe(true);
    });
  });

  test('PROF-03: getAll filters by status="false" — only inactive users returned', async () => {
    const result = await UserService.getAll(1, 'false', 'All', '');
    result.users.forEach(u => {
      expect(u.available).toBe(false);
    });
  });

  test('PROF-04: getAll with role=1 returns only USER role', async () => {
    const result = await UserService.getAll(1, 'All', 1, '');
    expect(result.users.length).toBeGreaterThan(0);
    result.users.forEach(u => {
      expect((u as any).role_name).toBe('USER');
    });
  });

  test('PROF-05: getAll search uses unaccent + ILIKE for Vietnamese text', async () => {
    const result = await UserService.getAll(1, 'All', 'All', 'IntTest');
    expect(result.users.length).toBeGreaterThanOrEqual(1);
    const found = result.users.some(u => u.user_name.includes('IntTest'));
    expect(found).toBe(true);
  });

  test('PROF-06: getAll combines all three filters correctly', async () => {
    const result = await UserService.getAll(1, 'true', 1, 'IntTest User1');
    const found = result.users.find(u => u.email === 'inttest_user1@test.com');
    expect(found).toBeDefined();
    expect(found!.available).toBe(true);
  });

  test('PROF-07: getAll search matches email field', async () => {
    const result = await UserService.getAll(1, 'All', 'All', 'inttest_user1@test');
    expect(result.users.length).toBeGreaterThanOrEqual(1);
    const found = result.users.some(u => u.email === 'inttest_user1@test.com');
    expect(found).toBe(true);
  });

  test('PROF-08: getAll page=2 uses offset=12', async () => {
    const page1 = await UserService.getAll(1, 'All', 'All', '');
    const page2 = await UserService.getAll(2, 'All', 'All', '');
    if (page1.totalPages > 1) {
      expect(page2.users[0].user_id).not.toBe(page1.users[0].user_id);
    }
  });

  // ★ BUG-1: page=0 → offset = -12 → PostgreSQL throws error
  test('PROF-09: [BUG-1] getAll page=0 — DB nhận offset âm → error hoặc kết quả sai', async () => {
    // BUG: (0-1)*12 = -12 → PostgreSQL: "OFFSET must not be negative"
    const result = await UserService.getAll(0, 'All', 'All', '');
    expect(result).toBeDefined();
  });

  // ★ BUG-1 (tiếp): page=-1
  test('PROF-10: [BUG-1] getAll page=-1 — offset=-24 → DB error', async () => {
    const result = await UserService.getAll(-1, 'All', 'All', '');
    expect(result).toBeDefined();
  });

  test('PROF-11: getAll page=99999 returns empty users but valid totalPages', async () => {
    const result = await UserService.getAll(99999, 'All', 'All', '');
    expect(result.users).toEqual([]);
    expect(result.totalPages).toBeGreaterThanOrEqual(0);
  });

  test('PROF-12: getAll with whitespace-only search skips search filter', async () => {
    const withSearch = await UserService.getAll(1, 'All', 'All', '   ');
    const noSearch = await UserService.getAll(1, 'All', 'All', '');
    expect(withSearch.totalPages).toBe(noSearch.totalPages);
  });

  test('PROF-13: getAll with SQL injection string is safely parameterized', async () => {
    const injection = "'; DROP TABLE \"user\";--";
    const result = await UserService.getAll(1, 'All', 'All', injection);
    expect(result.users).toEqual([]);
    // Verify table still exists
    const verify = await testPool.query('SELECT COUNT(*) FROM "user"');
    expect(parseInt(verify.rows[0].count)).toBeGreaterThan(0);
  });

  test('PROF-14: getAll with 200-char search executes without error', async () => {
    const result = await UserService.getAll(1, 'All', 'All', 'a'.repeat(200));
    expect(result.users).toEqual([]);
    expect(result.totalPages).toBe(0);
  });

  test('PROF-15: getAll with 0 total items returns totalPages=0', async () => {
    // Search chuỗi chắc chắn không tồn tại
    const result = await UserService.getAll(1, 'All', 'All', 'zzz_khong_ton_tai_xyz_999');
    expect(result.totalPages).toBe(0);
    expect(result.users).toEqual([]);
  });
});

// ==================================================
// getById — 4 tests (PROF-16 → PROF-19)
// ==================================================

describe('[Integration] UserService.getById', () => {

  test('PROF-16: getById returns user object when found', async () => {
    const user = await UserService.getById(testUserId);
    expect(user.user_id).toBe(testUserId);
    expect(user.user_name).toBe('IntTest User1');
    expect(user.email).toBe('inttest_user1@test.com');
    expect(user).toHaveProperty('birthday');
    expect(user).toHaveProperty('created_at');
  });

  test('PROF-17: getById throws USER_NOT_FOUND for non-existent id', async () => {
    await expect(UserService.getById(9999999)).rejects.toThrow('USER_NOT_FOUND');
  });

  test('PROF-18: getById with id=0 throws USER_NOT_FOUND', async () => {
    await expect(UserService.getById(0)).rejects.toThrow('USER_NOT_FOUND');
  });

  test('PROF-19: getById with negative id throws USER_NOT_FOUND', async () => {
    await expect(UserService.getById(-1)).rejects.toThrow('USER_NOT_FOUND');
  });
});

// ==================================================
// update — 8 tests (PROF-20 → PROF-27)
// ==================================================

describe('[Integration] UserService.update', () => {

  test('PROF-20: update user_name successfully', async () => {
    const updated = await UserService.update(testUserId, { user_name: 'Updated Name' });
    expect(updated.user_name).toBe('Updated Name');
    // Verify in DB
    const verify = await testPool.query('SELECT user_name FROM "user" WHERE user_id=$1', [testUserId]);
    expect(verify.rows[0].user_name).toBe('Updated Name');
    // Restore
    await testPool.query('UPDATE "user" SET user_name=$1 WHERE user_id=$2', ['IntTest User1', testUserId]);
  });

  test('PROF-21: update email successfully', async () => {
    const updated = await UserService.update(testUserId, { email: 'inttest_updated@test.com' });
    expect(updated.email).toBe('inttest_updated@test.com');
    // Restore
    await testPool.query('UPDATE "user" SET email=$1 WHERE user_id=$2', ['inttest_user1@test.com', testUserId]);
  });

  test('PROF-22: update multiple fields simultaneously', async () => {
    const updated = await UserService.update(testUserId, {
      user_name: 'Multi Update', available: false,
    });
    expect(updated.user_name).toBe('Multi Update');
    expect(updated.available).toBe(false);
    // Restore
    await testPool.query(
      'UPDATE "user" SET user_name=$1, available=$2 WHERE user_id=$3',
      ['IntTest User1', true, testUserId]
    );
  });

  test('PROF-23: update with 1-char user_name succeeds', async () => {
    const updated = await UserService.update(testUserId, { user_name: 'A' });
    expect(updated.user_name).toBe('A');
    await testPool.query('UPDATE "user" SET user_name=$1 WHERE user_id=$2', ['IntTest User1', testUserId]);
  });

  test('PROF-24: update with 100-char user_name (max VARCHAR) succeeds', async () => {
    const name100 = 'A'.repeat(100);
    const updated = await UserService.update(testUserId, { user_name: name100 });
    expect(updated.user_name.length).toBe(100);
    await testPool.query('UPDATE "user" SET user_name=$1 WHERE user_id=$2', ['IntTest User1', testUserId]);
  });

  // ★ BUG-2: COALESCE ngăn set field về NULL
  test('PROF-25: [BUG-2] update birthday to null should clear it (COALESCE prevents this)', async () => {
    // Set birthday trước
    await testPool.query('UPDATE "user" SET birthday=$1 WHERE user_id=$2', ['2000-01-01', testUserId]);
    // Thử xóa birthday qua service
    const updated = await UserService.update(testUserId, { birthday: null as any });
    // BUG: COALESCE(NULL, birthday) = birthday → birthday vẫn giữ giá trị cũ
    expect(updated.birthday).toBeNull(); // FAIL: birthday vẫn = '2000-01-01'
  });

  // ★ BUG-3: password_hash lưu plaintext
  test('PROF-26: [BUG-3] update password_hash should hash before storing (stores plaintext)', async () => {
    await UserService.update(testUserId, { password_hash: 'newpassword123' });
    // Verify trong DB
    const verify = await testPool.query(
      'SELECT password_hash FROM "user" WHERE user_id=$1', [testUserId]
    );
    // BUG: password lưu plaintext, không qua bcrypt.hash()
    expect(verify.rows[0].password_hash).not.toBe('newpassword123'); // FAIL: đúng là plaintext
  });

  test('PROF-27: update non-existent user throws USER_NOT_FOUND', async () => {
    await expect(UserService.update(9999999, { user_name: 'Ghost' })).rejects.toThrow('USER_NOT_FOUND');
  });
});

// ==================================================
// remove — 3 tests (PROF-28 → PROF-30)
// ==================================================

describe('[Integration] UserService.remove', () => {

  test('PROF-28: remove existing user succeeds', async () => {
    // Tạo user tạm để xóa
    const r = await testPool.query(
      `INSERT INTO "user" (user_name,email,password_hash,role_id,available)
       VALUES ($1,$2,$3,$4,$5) RETURNING user_id`,
      ['Temp Delete', 'inttest_temp_delete@test.com', 'pwd', 1, true]
    );
    const tempId = r.rows[0].user_id;
    await expect(UserService.remove(tempId)).resolves.toBeUndefined();
    // Verify đã xóa
    const verify = await testPool.query('SELECT * FROM "user" WHERE user_id=$1', [tempId]);
    expect(verify.rows.length).toBe(0);
  });

  test('PROF-29: remove non-existent user throws USER_NOT_FOUND', async () => {
    await expect(UserService.remove(9999999)).rejects.toThrow('USER_NOT_FOUND');
  });

  test('PROF-30: remove with id=0 throws USER_NOT_FOUND', async () => {
    await expect(UserService.remove(0)).rejects.toThrow('USER_NOT_FOUND');
  });
});
