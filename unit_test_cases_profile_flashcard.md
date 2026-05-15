# Unit Test Cases — Profile Service & Flashcard Service

> [!NOTE]
> **Format:** Theo mẫu Google Sheets tab Bank Service / Exam Service
> **Focus:** Boundary Value Analysis + Functional Testing
> **Tổng:** 30 test cases × 2 service = 60 test cases

---

## 1. Profile Service (`user.service.ts`)

| Test case ID | File Name | Method name | Purpose | Input | Expected result |
|---|---|---|---|---|---|
| PROF-01 | user.service.ts | getAll | Lấy danh sách user trang đầu, không filter | `page=1; status="All"; role="All"; searchValue=""` | Trả về `{ users: User[], totalPages }` với tối đa 12 users; `totalPages = Math.ceil(total / 12)` |
| PROF-02 | user.service.ts | getAll | Lọc theo status = "true" (active users) | `page=1; status="true"; role="All"; searchValue=""` | Chỉ trả về users có `available = true`; SQL WHERE chứa `u.available = true` |
| PROF-03 | user.service.ts | getAll | Lọc theo status = "false" (disabled users) | `page=1; status="false"; role="All"; searchValue=""` | Chỉ trả về users có `available = false` |
| PROF-04 | user.service.ts | getAll | Lọc theo role cụ thể (role_id = 1) | `page=1; status="All"; role=1; searchValue=""` | Chỉ trả về users có `role_id = 1` (USER role) |
| PROF-05 | user.service.ts | getAll | Lọc theo role cụ thể (role_id = 2) | `page=1; status="All"; role=2; searchValue=""` | Chỉ trả về users có `role_id = 2` (ADMIN role) |
| PROF-06 | user.service.ts | getAll | Tìm kiếm theo tên user (có dấu tiếng Việt) | `page=1; status="All"; role="All"; searchValue="Nguyễn"` | Trả về users có `user_name` chứa "Nguyễn" (unaccent + ILIKE) |
| PROF-07 | user.service.ts | getAll | Tìm kiếm theo email | `page=1; status="All"; role="All"; searchValue="admin@gmail"` | Trả về users có `email` chứa "admin@gmail" |
| PROF-08 | user.service.ts | getAll | Kết hợp filter status + role + search | `page=1; status="true"; role=1; searchValue="test"` | Trả về users thỏa cả 3 điều kiện: `available=true`, `role_id=1`, name/email chứa "test" |
| PROF-09 | user.service.ts | getAll | Pagination — page = 2 | `page=2; status="All"; role="All"; searchValue=""` | `offset = (2-1) * 12 = 12`; trả về users từ record thứ 13 |
| PROF-10 | user.service.ts | getAll | Boundary — page = 0 (invalid, dưới min) | `page=0; status="All"; role="All"; searchValue=""` | `offset = (0-1) * 12 = -12` → kết quả không xác định hoặc lỗi DB; nên trả về page 1 hoặc throw error |
| PROF-11 | user.service.ts | getAll | Boundary — page = -1 (negative) | `page=-1; status="All"; role="All"; searchValue=""` | `offset = (-1-1) * 12 = -24` → DB error hoặc empty result |
| PROF-12 | user.service.ts | getAll | Boundary — page rất lớn (vượt tổng) | `page=99999; status="All"; role="All"; searchValue=""` | Trả về `{ users: [], totalPages }` — danh sách rỗng vì offset vượt quá tổng records |
| PROF-13 | user.service.ts | getAll | Boundary — searchValue chỉ có khoảng trắng | `page=1; status="All"; role="All"; searchValue="   "` | `searchValue.trim() === ""` → bỏ qua search filter, trả về tất cả users |
| PROF-14 | user.service.ts | getAll | Boundary — searchValue dài 200 ký tự (max email VARCHAR) | `page=1; status="All"; role="All"; searchValue="a".repeat(200)` | Query thực thi bình thường, trả về `{ users: [], totalPages: 0 }` vì không match |
| PROF-15 | user.service.ts | getAll | Functional — searchValue chứa ký tự đặc biệt SQL | `page=1; status="All"; role="All"; searchValue="'; DROP TABLE user;--"` | Parameterized query ngăn SQL injection; trả về kết quả bình thường (empty hoặc match) |
| PROF-16 | user.service.ts | getById | Lấy user theo ID hợp lệ | `id=1` | Trả về User object chứa `user_id, user_name, email, birthday, created_at, role_id, available` |
| PROF-17 | user.service.ts | getById | Boundary — ID không tồn tại | `id=99999` | Throw `Error('USER_NOT_FOUND')` |
| PROF-18 | user.service.ts | getById | Boundary — ID = 0 | `id=0` | Throw `Error('USER_NOT_FOUND')` — không có user_id = 0 trong SERIAL |
| PROF-19 | user.service.ts | getById | Boundary — ID âm | `id=-1` | Throw `Error('USER_NOT_FOUND')` |
| PROF-20 | user.service.ts | update | Cập nhật tên user thành công | `id=1; user={ user_name: "New Name" }` | Trả về User với `user_name = "New Name"`, các field khác giữ nguyên (COALESCE) |
| PROF-21 | user.service.ts | update | Cập nhật email thành công | `id=1; user={ email: "new@email.com" }` | Trả về User với `email = "new@email.com"` |
| PROF-22 | user.service.ts | update | Cập nhật nhiều field cùng lúc | `id=1; user={ user_name: "ABC", email: "abc@test.com", birthday: "2000-01-01", role_id: 2, available: false }` | Trả về User có tất cả field được cập nhật đúng |
| PROF-23 | user.service.ts | update | Boundary — cập nhật user_name 1 ký tự | `id=1; user={ user_name: "A" }` | Cập nhật thành công, `user_name = "A"` |
| PROF-24 | user.service.ts | update | Boundary — user_name dài 100 ký tự (max VARCHAR) | `id=1; user={ user_name: "A".repeat(100) }` | Cập nhật thành công, `user_name` có đúng 100 ký tự |
| PROF-25 | user.service.ts | update | Boundary — user_name dài 101 ký tự (vượt max) | `id=1; user={ user_name: "A".repeat(101) }` | DB throw error do vượt VARCHAR(100) |
| PROF-26 | user.service.ts | update | Boundary — email dài 200 ký tự (max VARCHAR) | `id=1; user={ email: "a".repeat(192) + "@test.com" }` (tổng 200) | Cập nhật thành công |
| PROF-27 | user.service.ts | update | Boundary — email dài 201 ký tự (vượt max) | `id=1; user={ email: "a".repeat(193) + "@test.com" }` (tổng 201) | DB throw error do vượt VARCHAR(200) |
| PROF-28 | user.service.ts | update | Cập nhật user không tồn tại | `id=99999; user={ user_name: "Ghost" }` | Throw `Error('USER_NOT_FOUND')` |
| PROF-29 | user.service.ts | remove | Xóa user thành công | `id=1` (user tồn tại) | `rowCount = 1`, không throw error, return void |
| PROF-30 | user.service.ts | remove | Boundary — Xóa user không tồn tại | `id=99999` | `rowCount = 0` → Throw `Error('USER_NOT_FOUND')` |

---

## 2. Flashcard Service (`flashcard.service.ts` + `flashcard.deck.service.ts`)

| Test case ID | File Name | Method name | Purpose | Input | Expected result |
|---|---|---|---|---|---|
| FC-01 | flashcard.service.ts | add | Thêm flashcard thành công khi deck chưa đầy | `data={ front: "Apple", back: "Táo", example: "I eat an apple", flashcard_deck_id: 1 }`; deck hiện có 10 cards | Trả về Flashcard object mới với đầy đủ fields; `count < 50` nên insert thành công |
| FC-02 | flashcard.service.ts | add | Boundary — Thêm flashcard khi deck có 49 cards (dưới limit) | `data={ front: "Test", back: "Test", flashcard_deck_id: 1 }`; deck hiện có 49 cards | Trả về Flashcard object mới (card thứ 50); `count = 49 < 50` → cho phép |
| FC-03 | flashcard.service.ts | add | Boundary — Thêm flashcard khi deck đã có 50 cards (đạt limit) | `data={ front: "Test", back: "Test", flashcard_deck_id: 1 }`; deck hiện có 50 cards | Trả về `null`; `count >= 50` → không insert |
| FC-04 | flashcard.service.ts | add | Boundary — Thêm flashcard khi deck có 51 cards (vượt limit) | `data={ front: "Test", back: "Test", flashcard_deck_id: 1 }`; deck hiện có 51 cards | Trả về `null`; `count >= 50` → không insert |
| FC-05 | flashcard.service.ts | add | Boundary — front là chuỗi 1 ký tự | `data={ front: "A", back: "B", example: "", flashcard_deck_id: 1 }` | Trả về Flashcard object; `front = "A"` |
| FC-06 | flashcard.service.ts | add | Boundary — front rất dài (10000 ký tự) | `data={ front: "A".repeat(10000), back: "B", flashcard_deck_id: 1 }` | Thành công vì `front` là TEXT (không giới hạn) |
| FC-07 | flashcard.service.ts | add | Thêm flashcard với flashcard_deck_id không tồn tại | `data={ front: "X", back: "Y", flashcard_deck_id: 99999 }` | Trả về `null` (catch error do FK constraint violation) |
| FC-08 | flashcard.service.ts | add | Thêm flashcard với back = null | `data={ front: "Hello", back: null, example: null, flashcard_deck_id: 1 }` | Thành công; `back` và `example` nullable theo schema |
| FC-09 | flashcard.service.ts | update | Cập nhật front và back thành công | `id=1; data={ front: "New Front", back: "New Back" }` | Trả về Flashcard với `front = "New Front"`, `back = "New Back"` |
| FC-10 | flashcard.service.ts | update | Cập nhật status thành 'done' | `id=1; data={ status: "done" }` | Trả về Flashcard với `status = "done"` |
| FC-11 | flashcard.service.ts | update | Boundary — data rỗng (không có field nào) | `id=1; data={}` | Trả về `null` vì `fields.length === 0` |
| FC-12 | flashcard.service.ts | update | Cập nhật flashcard không tồn tại | `id=99999; data={ front: "Test" }` | Trả về `null` vì `result.rows[0]` undefined |
| FC-13 | flashcard.service.ts | remove | Xóa flashcard thành công | `id=1` (flashcard tồn tại) | Trả về `true`; `rowCount > 0` |
| FC-14 | flashcard.service.ts | remove | Boundary — Xóa flashcard không tồn tại | `id=99999` | Trả về `false`; `rowCount === 0` |
| FC-15 | flashcard.service.ts | quizFlashcard | Lấy flashcard quiz — deck có 5 pending, 3 miss, 2 done | `id=1`; deck 1 có 5 pending + 3 miss + 2 done | Trả về mảng 8 flashcards (chỉ status 'pending', 'miss', hoặc NULL); không bao gồm 'done' |
| FC-16 | flashcard.service.ts | quizFlashcard | Boundary — deck có 25 eligible flashcards (vượt LIMIT 20) | `id=1`; deck 1 có 25 pending cards | Trả về tối đa 20 flashcards (LIMIT 20), thứ tự RANDOM |
| FC-17 | flashcard.service.ts | quizFlashcard | Boundary — deck rỗng (0 flashcards) | `id=1`; deck 1 có 0 flashcards | Trả về mảng rỗng `[]` |
| FC-18 | flashcard.service.ts | quizFlashcard | Deck chỉ có flashcards status 'done' | `id=1`; deck 1 có 10 cards tất cả 'done' | Trả về mảng rỗng `[]` vì WHERE loại bỏ 'done' |
| FC-19 | flashcard.service.ts | reviewFlashcard | Lấy flashcard review — trả về tất cả status | `id=1`; deck 1 có 15 flashcards (mix status) | Trả về tất cả 15 flashcards bất kể status, thứ tự RANDOM |
| FC-20 | flashcard.service.ts | reviewFlashcard | Boundary — deck có > 20 flashcards | `id=1`; deck 1 có 30 flashcards | Trả về tối đa 20 flashcards (LIMIT 20) |
| FC-21 | flashcard.service.ts | reviewFlashcard | Boundary — deck rỗng | `id=1`; deck 1 có 0 flashcards | Trả về mảng rỗng `[]` |
| FC-22 | flashcard.service.ts | submitFlashcard | Submit quiz — có cả correct và miss | `answerCorrect=[1,2,3]; answerMiss=[4,5]` | Cards 1,2,3 có `status='done'`; cards 4,5 có `status='miss'`; return void |
| FC-23 | flashcard.service.ts | submitFlashcard | Boundary — answerCorrect rỗng, answerMiss có dữ liệu | `answerCorrect=[]; answerMiss=[1,2]` | Bỏ qua UPDATE done (length=0); chỉ UPDATE miss cho cards 1,2 |
| FC-24 | flashcard.service.ts | submitFlashcard | Boundary — answerCorrect có dữ liệu, answerMiss rỗng | `answerCorrect=[1,2,3]; answerMiss=[]` | Chỉ UPDATE done cho cards 1,2,3; bỏ qua UPDATE miss (length=0) |
| FC-25 | flashcard.service.ts | submitFlashcard | Boundary — cả hai mảng đều rỗng | `answerCorrect=[]; answerMiss=[]` | Không thực hiện UPDATE nào; return void bình thường |
| FC-26 | flashcard.deck.service.ts | create | Tạo deck mới thành công | `data={ title: "Từ vựng N3", description: "JLPT N3", user_id: 1 }` | Trả về FlashcardDeck object mới với `title, description, user_id, created_at` |
| FC-27 | flashcard.deck.service.ts | create | Boundary — title 1 ký tự | `data={ title: "A", description: null, user_id: 1 }` | Tạo thành công; `title = "A"` |
| FC-28 | flashcard.deck.service.ts | create | Boundary — title dài 500 ký tự (max VARCHAR) | `data={ title: "A".repeat(500), description: "test", user_id: 1 }` | Tạo thành công; title có đúng 500 ký tự |
| FC-29 | flashcard.deck.service.ts | create | Boundary — title dài 501 ký tự (vượt max) | `data={ title: "A".repeat(501), description: "test", user_id: 1 }` | DB throw error do vượt VARCHAR(500) |
| FC-30 | flashcard.deck.service.ts | remove | Xóa deck thành công — cascade xóa flashcards | `id=1` (deck tồn tại, có 5 flashcards) | Trả về `true`; deck và tất cả flashcards con bị xóa (ON DELETE CASCADE) |

---

## Bảng tổng hợp

### Profile Service

| Loại test | Số lượng |
|---|---|
| Functional Testing | 16 |
| Boundary Value Analysis | 14 |
| **Tổng** | **30** |

### Flashcard Service

| Loại test | Số lượng |
|---|---|
| Functional Testing | 14 |
| Boundary Value Analysis | 16 |
| **Tổng** | **30** |

> [!TIP]
> - Tất cả test cases đều dựa trên source code thực tế trong `user.service.ts`, `flashcard.service.ts`, và `flashcard.deck.service.ts`
> - Boundary values được lấy từ DB schema (`db.sql`): VARCHAR(100) cho user_name, VARCHAR(200) cho email, VARCHAR(500) cho flashcard_deck title, limit 50 flashcards/deck, LIMIT 20 cho quiz/review, pagination limit 12 (user) / 11 (deck)
> - Các test cho SQL injection, negative IDs, empty inputs đảm bảo tính robustness của service
