# Giải thích chi tiết từng testcase (User Service & Flashcard Service)

Dưới đây là giải thích chi tiết, phân tích từng dòng code cho 60 testcase trong hệ thống backend.

---

## I. FILE: `user.service.test.ts`

### 1. `UserService.getAll`

#### Test PROF-01: getAll page=1 no filters returns users and correct totalPages
**Mục đích**: Lấy danh sách user ở trang 1 không dùng bộ lọc.
**Tác động DB**: `SELECT` users với `LIMIT 12 OFFSET 0` và `SELECT COUNT(*)`.
- `const result = await UserService.getAll(1, 'All', 'All', '');`: Gọi hàm lấy danh sách user ở trang 1, không lọc trạng thái, không lọc quyền, không tìm kiếm.
- `expect(result.users.length).toBeGreaterThan(0);`: Đảm bảo mảng kết quả có chứa dữ liệu.
- `expect(result.users.length).toBeLessThanOrEqual(12);`: Đảm bảo số lượng trả về không vượt quá giới hạn 1 trang (12 user).
- `expect(result.totalPages).toBeGreaterThanOrEqual(1);`: Đảm bảo tính toán tổng số trang >= 1.
- `const user = result.users[0];`: Trích xuất user đầu tiên để kiểm tra cấu trúc.
- Các dòng `expect(user).toHaveProperty(...)`: Kiểm tra xem object user có đầy đủ các trường `user_id`, `user_name`, `email`, `available` từ DB hay không.

#### Test PROF-02: getAll filters by status="true"
**Mục đích**: Lọc danh sách chỉ lấy các user đang hoạt động.
**Tác động DB**: Thêm mệnh đề `WHERE available = true`.
- `const result = await UserService.getAll(1, 'true', 'All', '');`: Gọi hàm lấy user với bộ lọc `status = 'true'`.
- `result.users.forEach(u => {`: Lặp qua toàn bộ user trả về.
- `expect(u.available).toBe(true);`: Đảm bảo mọi user trong mảng đều có trạng thái `available` là `true`.

#### Test PROF-03: getAll filters by status="false"
**Mục đích**: Lọc danh sách chỉ lấy các user đã bị khóa.
**Tác động DB**: Thêm mệnh đề `WHERE available = false`.
- `const result = await UserService.getAll(1, 'false', 'All', '');`: Gọi hàm với bộ lọc `status = 'false'`.
- `result.users.forEach(u => { expect(u.available).toBe(false); });`: Lặp và kiểm tra tất cả user trả về đều bị khóa (`available = false`).

#### Test PROF-04: getAll with role=1 returns only USER role
**Mục đích**: Lọc danh sách chỉ lấy các user có role là 'USER'.
**Tác động DB**: Thêm mệnh đề `WHERE r.role_id = 1`.
- `const result = await UserService.getAll(1, 'All', 1, '');`: Gọi hàm với bộ lọc `role = 1`.
- `expect(result.users.length).toBeGreaterThan(0);`: Đảm bảo có dữ liệu.
- `result.users.forEach(u => { expect((u as any).role_name).toBe('USER'); });`: Đảm bảo mọi user đều được join với bảng role và có tên role là 'USER'.

#### Test PROF-05: getAll search uses unaccent + ILIKE for Vietnamese text
**Mục đích**: Tìm kiếm theo tên hoặc email hỗ trợ tiếng Việt không dấu.
**Tác động DB**: Thêm `WHERE unaccent(user_name) ILIKE unaccent('%IntTest%')`.
- `const result = await UserService.getAll(1, 'All', 'All', 'IntTest');`: Gọi hàm với chuỗi tìm kiếm 'IntTest'.
- `expect(result.users.length).toBeGreaterThanOrEqual(1);`: Đảm bảo tìm thấy ít nhất 1 kết quả.
- `const found = result.users.some(u => u.user_name.includes('IntTest'));`: Kiểm tra xem trong mảng trả về có user nào chứa chuỗi này trong tên không.
- `expect(found).toBe(true);`: Xác nhận tìm kiếm chính xác.

#### Test PROF-06: getAll combines all three filters correctly
**Mục đích**: Kết hợp nhiều bộ lọc cùng lúc.
**Tác động DB**: `WHERE available = true AND r.role_id = 1 AND unaccent(user_name) ILIKE ...`
- `const result = await UserService.getAll(1, 'true', 1, 'IntTest User1');`: Truyền đồng thời cả 3 tham số lọc.
- `const found = result.users.find(u => u.email === 'inttest_user1@test.com');`: Tìm user cụ thể đã được tạo trong bước `beforeAll`.
- `expect(found).toBeDefined();`: Đảm bảo user này lọt qua được tất cả các bộ lọc.
- `expect(found!.available).toBe(true);`: Xác nhận trạng thái của user này đúng là true.

#### Test PROF-07: getAll search matches email field
**Mục đích**: Xác nhận tìm kiếm hoạt động trên cả cột email.
- `const result = await UserService.getAll(1, 'All', 'All', 'inttest_user1@test');`: Gửi từ khóa là một phần của email.
- `const found = result.users.some(u => u.email === 'inttest_user1@test.com');`: Duyệt tìm user có email tương ứng.
- `expect(found).toBe(true);`: Khẳng định tìm kiếm theo email hoạt động.

#### Test PROF-08: getAll page=2 uses offset=12
**Mục đích**: Kiểm tra phân trang.
**Tác động DB**: Sử dụng `OFFSET 12`.
- `const page1 = await UserService.getAll(1, 'All', 'All', '');`: Lấy trang 1.
- `const page2 = await UserService.getAll(2, 'All', 'All', '');`: Lấy trang 2.
- `if (page1.totalPages > 1) {`: Nếu DB có nhiều hơn 1 trang dữ liệu...
- `expect(page2.users[0].user_id).not.toBe(page1.users[0].user_id);`: Phần tử đầu tiên của trang 2 phải khác phần tử đầu của trang 1 (chứng tỏ OFFSET đã hoạt động).

#### Test PROF-09: [BUG-1] getAll page=0
**Mục đích**: Bắt bug thiếu validate trang <= 0.
- `const result = await UserService.getAll(0, 'All', 'All', '');`: Truyền page=0. Do không có validate, offset = (0-1)*12 = -12.
- `expect(result).toBeDefined();`: Test đang cố bắt việc hàm chạy thành công, nhưng thực tế PostgreSQL sẽ bắn lỗi `OFFSET must not be negative`, làm test này **FAIL** để lộ diện bug.

#### Test PROF-10: [BUG-1] getAll page=-1
**Mục đích**: Tương tự PROF-09 nhưng với page âm.
- `const result = await UserService.getAll(-1, 'All', 'All', '');`: Truyền page=-1, tạo offset -24. Sẽ gây lỗi DB và làm test FAIL.

#### Test PROF-11: getAll page=99999
**Mục đích**: Test giá trị trang cực lớn.
- `const result = await UserService.getAll(99999, 'All', 'All', '');`: Lấy trang không tồn tại.
- `expect(result.users).toEqual([]);`: Đảm bảo trả về mảng rỗng thay vì lỗi.
- `expect(result.totalPages).toBeGreaterThanOrEqual(0);`: Tổng số trang vẫn tính đúng.

#### Test PROF-12: getAll with whitespace-only search skips search filter
**Mục đích**: Kiểm tra cách xử lý chuỗi tìm kiếm chỉ có dấu cách.
- `const withSearch = await UserService.getAll(1, 'All', 'All', '   ');`: Truyền toàn dấu cách.
- `const noSearch = await UserService.getAll(1, 'All', 'All', '');`: Truyền chuỗi rỗng.
- `expect(withSearch.totalPages).toBe(noSearch.totalPages);`: Kết quả của 2 cách gọi phải như nhau (bộ lọc search bị bỏ qua).

#### Test PROF-13: getAll with SQL injection string is safely parameterized
**Mục đích**: Đảm bảo không bị SQL Injection.
- `const injection = "'; DROP TABLE \"user\";--";`: Tạo chuỗi mã độc.
- `const result = await UserService.getAll(1, 'All', 'All', injection);`: Đưa chuỗi vào tìm kiếm. Nếu code dùng string concatenation, bảng sẽ bị xóa. Nếu dùng parameterization (`$1`), nó chỉ tìm kiếm chuỗi này.
- `expect(result.users).toEqual([]);`: Không tìm thấy user nào tên như vậy.
- `const verify = await testPool.query('SELECT COUNT(*) FROM "user"');`: Kiểm tra bảng `user` xem còn tồn tại không.
- `expect(parseInt(verify.rows[0].count)).toBeGreaterThan(0);`: Đảm bảo bảng không bị xóa, chứng tỏ an toàn.

#### Test PROF-14: getAll with 200-char search
**Mục đích**: Test input quá dài.
- `const result = await UserService.getAll(1, 'All', 'All', 'a'.repeat(200));`: Tìm chuỗi 200 chữ 'a'.
- `expect(result.users).toEqual([]);`: Chạy mượt mà không lỗi server.

#### Test PROF-15: getAll with 0 total items
**Mục đích**: Kiểm tra logic chia trang khi không có dữ liệu.
- `const result = await UserService.getAll(1, 'All', 'All', 'zzz_khong_ton_tai...);`: Tìm kiếm dữ liệu không tồn tại.
- `expect(result.totalPages).toBe(0);`: Phải trả về 0 trang (thay vì NaN hay null).

---

### 2. `UserService.getById`

#### Test PROF-16: getById returns user object when found
**Mục đích**: Lấy user theo ID hợp lệ.
**Tác động DB**: `SELECT * FROM "user" WHERE user_id=$1`.
- `const user = await UserService.getById(testUserId);`: Gọi hàm lấy user đã được tạo sẵn.
- `expect(user.user_id).toBe(testUserId);`: Khẳng định lấy đúng ID.
- `expect(user.user_name).toBe('IntTest User1');`: Khẳng định lấy đúng tên.
- `expect(user).toHaveProperty('birthday');`: Đảm bảo các field khác tồn tại.

#### Test PROF-17: getById throws USER_NOT_FOUND
**Mục đích**: Lấy user không tồn tại.
- `await expect(UserService.getById(9999999)).rejects.toThrow('USER_NOT_FOUND');`: Khi truyền ID lạ, hàm phải ném ra lỗi `USER_NOT_FOUND` chứ không được trả về `null` hay lỗi hệ thống.

#### Test PROF-18 & PROF-19: getById with id=0 or negative id
**Mục đích**: Lấy user với ID không hợp lệ về mặt ngữ nghĩa (0 hoặc âm).
- `await expect(UserService.getById(0)).rejects.toThrow('USER_NOT_FOUND');`: Cũng phải bắn lỗi Not Found an toàn.

---

### 3. `UserService.update`

#### Test PROF-20: update user_name successfully
**Mục đích**: Đổi tên user.
**Tác động DB**: `UPDATE "user" SET user_name=$1 WHERE user_id=$2`.
- `const updated = await UserService.update(testUserId, { user_name: 'Updated Name' });`: Đổi tên user.
- `expect(updated.user_name).toBe('Updated Name');`: Kết quả trả về chứa tên mới.
- `const verify = await testPool.query(...);`: Truy vấn thẳng vào DB để kiểm tra chéo.
- `expect(verify.rows[0].user_name).toBe('Updated Name');`: Đảm bảo DB thực sự được ghi nhận.
- `await testPool.query('UPDATE...);`: Khôi phục lại dữ liệu gốc để không ảnh hưởng test khác.

#### Test PROF-21 & PROF-22: update email & multiple fields
**Mục đích**: Đổi email và đổi cùng lúc nhiều trường.
- `const updated = await UserService.update(testUserId, { user_name: 'Multi Update', available: false });`: Truyền nhiều field vào data object.
- `expect(updated.user_name).toBe('Multi Update');`: Đảm bảo field 1 đổi.
- `expect(updated.available).toBe(false);`: Đảm bảo field 2 đổi.

#### Test PROF-23 & PROF-24: boundary value for user_name (1 & 100 chars)
**Mục đích**: Update với các chuỗi kích thước tới hạn.
- Đưa chuỗi 'A' và chuỗi 100 ký tự 'A' vào hàm update, đảm bảo query chạy qua và DB lưu trữ an toàn.

#### Test PROF-25: [BUG-2] update birthday to null
**Mục đích**: Bắt bug câu lệnh SQL không cho phép set NULL.
- `await testPool.query('UPDATE "user" SET birthday=$1...', ['2000-01-01', ...]);`: Gán ngày sinh có dữ liệu trước.
- `const updated = await UserService.update(testUserId, { birthday: null as any });`: Gửi yêu cầu xóa ngày sinh.
- `expect(updated.birthday).toBeNull();`: Kiểm tra xem đã null chưa. Test này sẽ **FAIL** vì code DB dùng `COALESCE($1, birthday)` khiến null bị gạt đi và giữ nguyên ngày sinh cũ.

#### Test PROF-26: [BUG-3] update password_hash should hash
**Mục đích**: Bắt bug lưu mật khẩu dưới dạng văn bản thuần (plaintext).
- `await UserService.update(testUserId, { password_hash: 'newpassword123' });`: Cập nhật mật khẩu mới.
- `const verify = await testPool.query(...);`: Vào thẳng DB đọc password đã lưu.
- `expect(verify.rows[0].password_hash).not.toBe('newpassword123');`: Cố gắng kiểm tra rằng mật khẩu KHÔNG PHẢI là chữ "newpassword123" (nghĩa là nó phải bị băm bcrypt). Test này sẽ **FAIL** vì phát hiện ra mật khẩu thực chất đã bị lưu plaintext.

#### Test PROF-27: update non-existent user
**Mục đích**: Update ID lạ.
- `await expect(UserService.update(9999999, ...)).rejects.toThrow('USER_NOT_FOUND');`: Bắt buộc ném lỗi quy chuẩn.

---

### 4. `UserService.remove`

#### Test PROF-28: remove existing user succeeds
**Mục đích**: Xóa user.
**Tác động DB**: `DELETE FROM "user" WHERE user_id=$1`.
- `const r = await testPool.query('INSERT...');`: Tạo ra một user tạm để test xóa (tránh xóa mất user dùng chung).
- `await expect(UserService.remove(tempId)).resolves.toBeUndefined();`: Hàm remove không trả về gì (void), chỉ việc giải quyết thành công là đủ.
- `const verify = await testPool.query(...);`: Kiểm tra trong DB.
- `expect(verify.rows.length).toBe(0);`: Bản ghi thực sự đã bốc hơi khỏi DB.

#### Test PROF-29 & PROF-30: remove non-existent / id=0
**Mục đích**: Xóa các ID không có thật.
- Đảm bảo quăng lỗi `USER_NOT_FOUND`.

---

## II. FILE: `flashcard.service.test.ts`

### 1. `FlashcardService.add`

#### Test FC-01: add flashcard successfully
**Mục đích**: Thêm thẻ flashcard mới.
**Tác động DB**: Gửi `SELECT COUNT(*)` (check limit) và `INSERT INTO flashcard`.
- `const result = await FlashcardService.add({ front: 'Apple', back: 'Táo', ... });`: Gọi hàm add.
- `expect(result!.front).toBe('Apple');`: Nhận về object chứa dữ liệu vừa tạo.
- `const verify = await testPool.query(...); expect(verify.rows.length).toBe(1);`: Khẳng định DB đã lưu.

#### Test FC-02: add when deck has 49 cards (50th card)
**Mục đích**: Thêm thẻ ngay tại biên dưới limit.
- Tạo một deck có sẵn 49 thẻ.
- Gọi add thêm thẻ số 50.
- `expect(result).not.toBeNull();`: Đảm bảo thêm thành công.

#### Test FC-03 & FC-04: add when deck has 50/51 cards
**Mục đích**: Thêm thẻ khi deck đã chạm limit.
- Tạo một deck có sẵn 50 (hoặc 51) thẻ.
- Gọi add thêm thẻ mới.
- `expect(result).toBeNull();`: Dịch vụ phải chặn lại, trả về null, không insert.

#### Test FC-05: [BUG-5] Missing transaction BEGIN/COMMIT
**Mục đích**: Bắt lỗi race condition do thiếu transaction (chưa Lock DB).
- `const pg = require('pg'); const querySpy = jest.spyOn(pg.Client.prototype, 'query');`: Gắn gián điệp (spy) vào module pg để bắt lén các lệnh truy vấn.
- `await FlashcardService.add(...);`: Gọi hàm add.
- `const queries = querySpy.mock.calls.map(call => String(call[0]).trim().toUpperCase());`: Lấy toàn bộ query string in hoa.
- `const hasBegin = queries.some(q => q === 'BEGIN');`: Tìm xem có lệnh `BEGIN` nào được gọi không.
- `expect(hasBegin).toBe(true);`: Test mong đợi là có transaction BEGIN, nhưng thực tế mã nguồn không có. Test này **FAIL**, lật tẩy bug.

#### Test FC-06: add with 1-char front succeeds
**Mục đích**: Giá trị biên độ dài mặt trước flashcard.
- `FlashcardService.add({ front: 'A', back: 'B' ...})`: Truyền từ vựng chỉ có 1 chữ cái. Đảm bảo thành công.

#### Test FC-07: add with non-existent deck_id
**Mục đích**: Xử lý lỗi Khóa ngoại (Foreign Key).
- `FlashcardService.add({ flashcard_deck_id: 9999999 ...})`: Đẩy ID deck ảo.
- PostgreSQL ném lỗi FK `23503`. Hàm add được thiết kế khối try-catch trả về null khi lỗi.
- `expect(result).toBeNull();`: Đảm bảo backend không sập.

#### Test FC-08: add with null back succeeds
**Mục đích**: Cột `back` nullable.
- Chèn `back: null`. Hàm add gọi thành công vì schema DB cho phép rỗng.

---

### 2. `FlashcardService.update`

#### Test FC-09: update front and back successfully
**Mục đích**: Chỉnh sửa thẻ từ.
**Tác động DB**: Gửi lệnh `UPDATE flashcard SET front=$1, back=$2...`.
- `await FlashcardService.update(id, { front: 'New Front', back: 'New Back' });`: Đổi 2 mặt thẻ.
- Verify trong DB xem 2 trường này đã lưu đúng giá trị `New Front` và `New Back` chưa.

#### Test FC-10: update with empty data
**Mục đích**: Gửi lên payload trống.
- `await FlashcardService.update(id, {});`: Không có field nào cần update.
- Hàm trả về `null` thay vì gửi query `UPDATE SET (rỗng)` gây lỗi DB.

#### Test FC-11: update non-existent flashcard
**Mục đích**: Update ID không có thật.
- Gửi ID ảo, DB không match dòng nào, hàm trả về `null`.

#### Test FC-12: [BUG-4] SQL injection qua object key names
**Mục đích**: Bắt lỗi ghép nối key thẳng vào SQL mà không parameterize.
- `const maliciousData = { "front; DROP TABLE flashcard--": "malicious" };`: Tạo object có key là mã độc.
- `await FlashcardService.update(id, maliciousData);`: Thực thi. Do mã nguồn duyệt key object `SET ${key} = $1` nên câu lệnh thành `SET front; DROP...`
- `expect(e.message).not.toMatch(/syntax error/i);`: Test kiểm tra xem có bị lỗi cú pháp SQL không. Vì DB bị chèn mã độc nên văng lỗi Syntax. Test này **FAIL**, báo động lỗ hổng SQL Injection nghiêm trọng.

---

### 3. `FlashcardService.remove`

#### Test FC-13: remove existing flashcard
**Mục đích**: Xóa thẻ từ.
- Tạo thẻ tạm, gọi `remove()`, hàm trả về `true`.
- Truy vấn DB `SELECT` bằng ID đó, kết quả là 0 rows.

#### Test FC-14: remove non-existent flashcard
**Mục đích**: Xóa ID không có thật.
- Gọi `remove()` với ID ảo. DB trả về `rowCount = 0`.
- Hàm return `false`.

---

### 4. `quizFlashcard`, `reviewFlashcard`, `submitFlashcard`

#### Test FC-15: quizFlashcard returns only pending/miss/null
**Mục đích**: Hàm quiz chỉ học những từ chưa thuộc.
**Tác động DB**: `SELECT ... WHERE status = 'pending' OR status = 'miss' OR status IS NULL`.
- Gọi hàm quiz.
- `expect(['pending', 'miss', null]).toContain(card.status);`: Lặp qua kết quả để khẳng định không có thẻ `done` nào lọt vào mảng.

#### Test FC-16 & FC-20: enforces LIMIT 20
**Mục đích**: Phân trang / Giới hạn số lượng thẻ mỗi lượt học.
- Gọi hàm quiz/review.
- `expect(result.length).toBeLessThanOrEqual(20);`: Luôn đảm bảo SQL có `LIMIT 20` để không sập RAM.

#### Test FC-17, FC-18, FC-21: Xử lý deck trống / deck hoàn thành
**Mục đích**: Edge cases khi không có từ để học.
- Đảm bảo các hàm này đều trả về mảng rỗng `[]` gọn gàng.

#### Test FC-22: submitFlashcard updates both correct and miss
**Mục đích**: Lưu tiến độ học tập (update array IDs).
**Tác động DB**: Gửi 2 câu query `UPDATE flashcard SET status = ... WHERE flashcard_id = ANY($1)`.
- `await FlashcardService.submitFlashcard([id1, id2], [id3]);`: Báo đúng 2 thẻ, báo sai 1 thẻ.
- Query lại DB, đảm bảo id1 có status `done`, id3 có status `miss`.

#### Test FC-23, FC-24, FC-25: submitFlashcard with empty arrays
**Mục đích**: Logic bỏ qua việc truy vấn nếu array trống.
- Báo đúng mảng rỗng -> Chỉ chạy query cho mảng miss.
- Báo sai mảng rỗng -> Chỉ chạy query cho mảng correct.
- Cả 2 rỗng -> Không chạy query nào, tránh sinh lỗi SQL 문.

---

### 5. `FlashcardDeckService` (FC-26 → FC-30)

#### Test FC-26: [BUG-6] deck getAll — COMMIT without BEGIN
**Mục đích**: Bắt lỗi viết transaction sai cú pháp.
- Dùng `jest.spyOn(pg.Client.prototype, 'query')` để theo dõi query SQL.
- `await FlashcardDeckService.getAll(...)`: Chạy logic.
- `const hasCommit = calls.some(sql => sql.includes('COMMIT'));`: Xác nhận code CÓ gọi COMMIT.
- `expect(hasBegin).toBe(true);`: Test check xem có `BEGIN` đi kèm không. Test này **FAIL** vì lập trình viên quên viết lệnh BEGIN mở transaction.

#### Test FC-27: [BUG-7] deck getAll mix pool và client
**Mục đích**: Bắt lỗi dùng chung Pool và Client, gây mất đồng bộ (Connection Leak).
- Theo dõi `pool.query`.
- `expect(spy).not.toHaveBeenCalled();`: Khi đã vào transaction với `client`, không được phép dùng `pool` để query trực tiếp nữa. Test này **FAIL** vì phát hiện code dùng `pool.query` xen giữa logic của `client`.

#### Test FC-28: [BUG-8] deck getById console.log leak
**Mục đích**: Bắt rò rỉ dữ liệu qua Log.
- Theo dõi `console.log`.
- `await FlashcardDeckService.getById(...)`: Gọi hàm lấy chi tiết.
- `expect(consoleSpy).not.toHaveBeenCalled();`: Khẳng định không được log ra màn hình. Test **FAIL** vì code backend in thẳng nội dung bảo mật của DB ra server log.

#### Test FC-29: create deck
**Mục đích**: Tạo deck cơ bản.
- Gọi create, nhận lại object, assert các properties khớp input, query DB xác thực `rowCount=1`.

#### Test FC-30: remove deck
**Mục đích**: Xóa deck cơ bản.
- Tạo deck tạm. Gọi remove. Kiểm tra trả về `true` và mất khỏi DB.

---
**Tổng kết**: Toàn bộ các luồng logic từ cơ bản (CRUD) tới các lỗ hổng kỹ thuật (BUG-1 đến BUG-8) đều được phản ánh hoàn hảo qua 60 testcase này. Từng dòng lệnh `expect()` sinh ra nhằm đảm bảo không có chi tiết nào trong nghiệp vụ hay kịch bản lỗi bị bỏ sót.
