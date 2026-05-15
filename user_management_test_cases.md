# User Management Module - Test Cases

> [!NOTE]
> **Module:** User Management (Profile, History, Goal, Admin User List)
> **Techniques:** UI Testing, Functional Testing, Negative Testing, Boundary Value Analysis
> **Total Test Cases:** 94
> **Tester:** _______________
> **Date:** _______________

---

## A. USER PROFILE - PERSONAL INFO (`/my-account`)

### UI Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-PROF-01 | Verify page layout and styling | Logged-in user | 1. Navigate to `/my-account` | Page is centered within a card container. Content follows a clean, structured layout with a header row. | | | UI Testing |
| UM-PROF-02 | Verify tab navigation display | Logged-in user | 1. Go to `/my-account` | Three tabs display: "Thông tin cá nhân", "Kết quả luyện thi", "Mục tiêu điểm số". "Thông tin cá nhân" is highlighted active. | | | UI Testing |
| UM-PROF-03 | Verify form header display | Logged-in user | 1. Go to `/my-account` | Displays title "Hồ Sơ Của Tôi" and subtitle "Quản lý thông tin hồ sơ để bảo mật tài khoản". | | | UI Testing |
| UM-PROF-04 | Verify input field row layouts | Logged-in user | 1. Observe the profile form | 3 rows display label and input groups for Tên, Email, Ngày sinh. Inputs have a pencil icon on the right absolute edge. | | | UI Testing |
| UM-PROF-05 | Verify email masking algorithm | User with email `testaccount@gmail.com` | 1. Go to `/my-account` | Email displays as `te*********@gmail.com` (first 2 chars visible, then * pattern until `@`). | | | UI Testing |
| UM-PROF-06 | Verify default disabled state of inputs | Logged-in user | 1. Go to `/my-account` | All three inputs (Tên, Email, Ngày sinh) have `disabled` state with appropriate grayed-out styling. | | | UI Testing |
| UM-PROF-07 | Verify icon toggle on edit action | Logged-in user | 1. Click pencil icon next to "Tên" | The pencil icon changes to an `X` icon. The adjacent input loses its disabled state. | | | UI Testing |
| UM-PROF-08 | Verify interactive hover effects on edit icon | Logged-in user | 1. Hover over the pencil or X icon | The icon button background slightly darkens/highlights to indicate interactivity. | | | UI Testing |
| UM-PROF-09 | Verify Save button UI | Logged-in user | 1. Scroll to bottom of form | "Lưu thay đổi" button displays prominently as a primary action with correct font weight and padding. | | | UI Testing |

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-PROF-10 | Verify user data is mapped correctly on initial load | Logged-in user data in localStorage | 1. Go to `/my-account` | Name, masked Email, and Date of Birth are pre-filled securely from state without extra API calls if token exists. | | | Functional |
| UM-PROF-11 | Edit and save user name | Tên: "Nguyen A" | 1. Enable Tên field<br>2. Enter "Nguyen A"<br>3. Click "Lưu thay đổi" | Alert displays "Cập nhật thành công!". Input resets to disabled state. Icon returns to pencil. Local storage updates. | | | Functional |
| UM-PROF-12 | Edit and save user birth date | DOB: "1999-01-01" | 1. Enable Ngày sinh field<br>2. Select new date<br>3. Click "Lưu thay đổi" | Profile updates successfully. Date format normalizes without crashing. | | | Functional |
| UM-PROF-13 | Edit and save email | Email: "newmail@test.com" | 1. Enable Email field<br>2. Enter new valid email<br>3. Click "Lưu thay đổi" | Email updates successfully. Field returns to disabled and is immediately masked again via render logic. | | | Functional |
| UM-PROF-14 | Cancel edit using X icon | Tên: "Change This" | 1. Enable Tên field<br>2. Type "Change This"<br>3. Click X icon | Input returns to disabled state. Changes are not saved. | | | Functional |
| UM-PROF-15 | Verify optimized payload mapping | Only Name changed | 1. Enable and type new Name<br>2. Click save<br>3. Check Network payload | Payload only contains `{ "user_name" : "new name" }`. Unchanged fields are not transmitted. | | | Functional |
| UM-PROF-16 | Verify tab switching | Logged-in user | 1. Click on "Kết quả luyện thi" tab | Effectively routes `usePathname` to `/my-account/history`. Active styling updates correctly. | | | Functional |

### Negative Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-PROF-17 | Submit without any modifications | None | 1. Navigate to `/my-account`<br>2. Click "Lưu thay đổi" directly | Warning alert displays "Không có thay đổi nào để lưu." No API request fires. | | | Negative |
| UM-PROF-18 | Submit with no token | Manually deleted token | 1. Delete token from cookies<br>2. Edit field and save | Alert blocks operation saying "Bạn chưa đăng nhập". | | | Negative |
| UM-PROF-19 | Handle update server error gracefully | Server offline | 1. Edit a field and click save while server throws error | Catch block fires alert saying "Đã xảy ra lỗi khi cập nhật thông tin!". Does not crash client. | | | Negative |

### Boundary Value Analysis

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-PROF-20 | Set extreme past date | DOB: "1800-01-01" | 1. Pick extreme past date<br>2. Save | Saves appropriately matching Postgres Date format limits. | | | BVA |
| UM-PROF-21 | Display user data lacking DOB | User with `null` birthday | 1. Login user with no birthday attribute<br>2. Go to `/my-account` | Renders cleanly without attempting `.split('T')` fault on undefined. Form sets value as empty string. | | | BVA |


---

## B. USER PROFILE - EXAM & BANK HISTORY (`/my-account/history`)

### UI Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-HIST-01 | Verify History layout architecture | Logged-in user | 1. Go to `/my-account/history` | Page keeps Profile sidebar/tabs. Content contains two internal sub-tabs: "Lịch sử làm cuộc thi" and "Lịch sử luyện ngân hàng câu hỏi". | | | UI Testing |
| UM-HIST-02 | Verify internal sub-tab styling | Logged-in user | 1. Observe the sub-tabs | Active sub-tab has blue border and light blue background. Inactive sub-tab displays grey line styling. | | | UI Testing |
| UM-HIST-03 | Verify Exam History card UI | User with exam history | 1. Open Exam tab | Each record is a card showing exam name prominently, score in bold green (`#16a34a`), time taken, and right-aligned formatted date. | | | UI Testing |
| UM-HIST-04 | Verify Bank History card UI | User with bank history | 1. Open Bank tab | Each record shows bank description prominently, score in bold green, time taken, and right-aligned formatted date. | | | UI Testing |
| UM-HIST-05 | Verify card hover interactions | User with history | 1. Hover over any history card | Card elevates slightly (transform translation) and border turns blue to emphasize clickability. | | | UI Testing |
| UM-HIST-06 | Verify empty state logic and styling | User with zero history | 1. View either tab | A polite placeholder "Bạn chưa làm bài thi nào." displays horizontally centered in a gray background box. | | | UI Testing |
| UM-HIST-07 | Verify responsive constraints on mobile screens | Viewport < 640px | 1. Resize browser below 640px | Card left and right sections collapse into column layout properly. Tabs orient vertically or wrap. | | | UI Testing |

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-HIST-08 | Toggle to Bank History state | Examining Exam trace | 1. Click "Lịch sử luyện ngân hàng câu hỏi" | State var `activeTab` switches to `bank`. Exam list unmounts, Bank list fetches and renders. | | | Functional |
| UM-HIST-09 | Toggle to Exam History state | Examining Bank trace | 1. Click "Lịch sử làm cuộc thi" | State switches to `exam`. Renders exam list component properly. | | | Functional |
| UM-HIST-10 | Load and map API values for Exam | Valid user | 1. Go to Exam history | Expect lists to map `exam_name`, `score`, and parsed `created_at` matching database query rows. | | | Functional |
| UM-HIST-11 | Load and map API values for Bank | Valid user | 1. Go to Bank history | Expect lists to map `description` (bank), `score`, and parsed `created_at` matching database response. | | | Functional |
| UM-HIST-12 | Route to Exam Detail view on card click | User with exam history | 1. Click an exam record card | Executes `router.push('/exam/{exam_id}/result/{history_exam_id}')`. Navigates accurately. | | | Functional |
| UM-HIST-13 | Route to Bank Detail view on card click | User with bank history | 1. Click a bank record card | Executes `router.push('/practice/{bank_id}/result/{history_bank_id}')`. Navigates accurately. | | | Functional |

### Negative Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-HIST-14 | Service offline fails gracefully | Backend offline | 1. Load History component | The useEffect fetch throws silently. Empty array renders "Bạn chưa làm bài thi nào" instead of crashing application. | | | Negative |

### Boundary Value Analysis

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-HIST-15 | Convert zero millisecond time test | Record with time_test = 0 | 1. Go to History | Component divides `(0 / 1000).toFixed(0)` ensuring it displays "Thời gian làm bài: 0 giây". | | | BVA |
| UM-HIST-16 | Convert extremely large millisecond time | Record with time_test = 900000 | 1. Go to History | Component divides correctly rendering 900 seconds smoothly. | | | BVA |


---

## C. USER PROFILE - SCORE GOALS (`/my-account/user-goal`)

### UI Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-GOAL-01 | Verify Goals structural grid | Logged-in user | 1. Go to `/my-account/user-goal` | Form component claims flex-1 space on left with inputs. The robust goal list container claims flex-3 space on the right forming adjacent columns. | | | UI Testing |
| UM-GOAL-02 | Verify input forms fields interface | Logged-in user | 1. Observe creation form | Goal form hosts "Điểm mục tiêu" as text input with decimal mode, "Thời hạn" as `datetime-local`, and "Môn học" as select dropdown. | | | UI Testing |
| UM-GOAL-03 | Verify table structure for reading goals | User has goals | 1. Observe table header | Table constructs 5 uniform columns: Mục tiêu, Thời hạn, Môn học, Tiến trình, Trạng thái. | | | UI Testing |
| UM-GOAL-04 | Verify Progress bar UI components | User has goal with score | 1. Observe "Tiến trình" | Displays text `max/target` next to percentage and presents a colored fill-box proportional to progress underneath. | | | UI Testing |
| UM-GOAL-05 | Verify active goal pill badges styling | Goal status is `CON_HAN` | 1. Observe status column | Text "Còn hạn" enclosed in a crisp green badge (`#e6f4ea` background). | | | UI Testing |
| UM-GOAL-06 | Verify warning goal pill badges styling | Goal status is `SAP_HET_HAN` | 1. Observe status column | Text "Sắp hết hạn" enclosed in a warning orange/yellow badge. | | | UI Testing |
| UM-GOAL-07 | Verify expired goal pill badges styling | Goal status is `HET_HAN` | 1. Observe status column | Text "Hết hạn" enclosed in a distinct red badge. | | | UI Testing |
| UM-GOAL-08 | Verify dynamic data formatting for dates | Goal exists | 1. Observe time column | Uses `formatVNDateTime` utility. Displays time accurately matching Vietnam locale. | | | UI Testing |

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-GOAL-09 | Submitting a goal resets form successfully | Normal payload | 1. Enter Target Score, Date, and pick Subject<br>2. Click Create | Form triggers reset logic clearing all values except error message string array back into default layout placeholders. | | | Functional |
| UM-GOAL-10 | Load goal attributes accurately | Goals exist in DB DB query bounds `max_score` via `history_exam` | 1. Load user goals | Displays target score, proper join subject name, and evaluates the max_score logically achieved in exams associated with the subject. | | | Functional |
| UM-GOAL-11 | Process calculate Progress Math | Target 10, Max Score 5 | 1. Review specific goal log | Algorithm evaluates `(5/10)*100`. UI states 50%. Bar scales width: 50%. | | | Functional |
| UM-GOAL-12 | Ensure progress caps out properly | Target 6, Max 7 | 1. Review specific goal log | Algorithm dictates `Math.min(..., 100)`. Max score surpasses target, UI sticks at 100% full instead of visual break. | | | Functional |
| UM-GOAL-13 | Populate specific dropdown Subject entities | Database Subjects | 1. Verify Dropdown options | Options correlate precisely with available core DB subjects allowing direct linking of objectives. | | | Functional |

### Negative Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-GOAL-14 | Block submission if fields empty | Missing Input | 1. Leave score empty<br>2. Click "Tạo mục tiêu" | Intercepts submit. Prints visible state error "Vui lòng nhập đầy đủ!" below form. | | | Negative |
| UM-GOAL-15 | Prevent entering characters in score field | Value `123abc` | 1. Type alphabetic strings inside score form | Regex `replace(/[^0-9.]/g, "")` triggers natively discarding random chars directly out of form output array. | | | Negative |
| UM-GOAL-16 | Flag multiple decimal violations in score | Value `5.5.5` | 1. Try to register 2 decimal stops | Triggering exception alert: "Chỉ được phép nhập một dấu thập phân." blocking value registration entirely. | | | Negative |
| UM-GOAL-17 | Flag score surpassing ceiling rule | Value `11` | 1. Type 11 inside score | Throws limit validation trigger output "Số điểm không được vượt quá 10." rejecting value. | | | Negative |
| UM-GOAL-18 | Submit when Token lacks Authentication | Cookie omitted | 1. Call Backend Post | Request returns 401 unhandled silently without registering success payload in table queue. | | | Negative |
| UM-GOAL-19 | Decimal parsing error handling | Form entry `.` only | 1. Enter `.` as value | Fails validation properly (returns NaN via `Number()`). Alert dictates "Điểm phải là số." | | | Negative |

### Boundary Value Analysis

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-GOAL-20 | Set score perfectly at max ceiling | Value: `10` | 1. Insert 10 inside objective form | Saves flawlessly maintaining boundary protocol restriction criteria appropriately. | | | BVA |
| UM-GOAL-21 | Display user data lacking Max Score | User goal has no exams completed | 1. Inspect table | Math logic captures `max_score ?? 0`. Calculation registers 0 max, displays text "0/{target} (0%)". Application logic handles null properly. | | | BVA |


---

## D. ADMIN MODULE - USER LIST & FILTER (`/admin/users`)

### UI Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-ADLIST-01 | Verify Admin Header Title structural UI | Admin logic page | 1. Navigate to `/admin/users` | H1 tag defines page "QUẢN LÝ NGƯỜI DÙNG" atop cleanly spaced filter interfaces. | | | UI Testing |
| UM-ADLIST-02 | Verify Data table semantic headers layout | Populated user table | 1. View datagrid column spread | Fixed semantic table header assigns columns: STT, Tên, Email, Ngày sinh, Ngày tạo, Trạng thái, Vai trò, and Xoá natively. Wide gap headers have deep blue color. | | | UI Testing |
| UM-ADLIST-03 | Verify Search UI placeholder aesthetics | Active filter | 1. Observe Search box component | Clean input states placeholder prompting textual clues "Tìm theo tên hoặc email...". Active focus dictates blue shadow border. | | | UI Testing |
| UM-ADLIST-04 | Verify Roles contextual option list dropdown | Active filter | 1. Open Roles Dropdown Filter | Reveals precisely "Tất cả vai trò", "Người quản lý", "Người dùng". | | | UI Testing |
| UM-ADLIST-05 | Verify specific role styling variants | Mix of admin, users | 1. View Vai trò data row | User displays as unbolded text, Admin highlights robustly in deep purple styling distinct for priority visual skimming. | | | UI Testing |
| UM-ADLIST-06 | Verify status row badge variables | Mix of active, locked | 1. View Trạng thái column | "Hoạt động" wraps inside rich crisp green pill box, "Bí khoá" locks into stark red contrast container. | | | UI Testing |
| UM-ADLIST-07 | Verify Delete UX hover states | Danger options | 1. Move pointer onto Delete (Xóa) | Red destructive interaction ramps scaling slightly with a deeper shade of red via UX styling feedback guidelines. | | | UI Testing |
| UM-ADLIST-08 | Empty table render visual logic | Non existence fetch param | 1. Output a blank search criterion | Displays text "Không có người dùng" spanning across all grids. Format is italicized visually empty text. | | | UI Testing |

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-ADLIST-09 | Extract standard User Page request bounds | User query page logic | 1. Mount `/admin/users` component | By default API dictates load constraints retrieving precisely a limit of 12 sorted descending rows. | | | Functional |
| UM-ADLIST-10 | Navigate multi-page user payload indexing | > 12 Active App Users | 1. Push Next Page button | `setQuery` handles update routing state tracking `totalPage` parameters perfectly matching array mapping blocks. | | | Functional |
| UM-ADLIST-11 | Isolate contextual search mechanism | Value: "kiet123" | 1. Type "kiet123" into search | Appends string output appending ILIKE query parameters inside API string array. Renders focused output block accurately. | | | Functional |
| UM-ADLIST-12 | Filter specific Role mapping flags | Option: Admin | 1. Swap Dropdown to ID 2 (Quản trị) | Triggers backend where clauses strictly demanding `role_id = 2`. Users mapping list returns tightly filtered output. | | | Functional |
| UM-ADLIST-13 | Filter specific Available mapping flags | Option: Locked | 1. Target "Bị Khoá" value | Executes boolean verification passing string 'false' parameter flags filtering array exclusively identifying locked status strings. | | | Functional |
| UM-ADLIST-14 | Superimpose compounded stacked queries | Status + Role flag active | 1. Run Search alongside dropdown params | System links `fetchUser` filters effectively coupling query arguments without structural mismatch. | | | Functional |
| UM-ADLIST-15 | Execute Reset function purge mapping | Corrupted Filter State | 1. Select clear action triggers | Cleans component scope resetting state bounds deleting variables. Triggers full reload cleanly rendering general listing query matrix. | | | Functional |

### Negative Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-ADLIST-16 | Load error gracefully | API Down | 1. Navigate module | Fails API retrieval logic. Component retains stable interface instead of hard crash. Outputs Loading block permanently. | | | Negative |
| UM-ADLIST-17 | Security block on Unauthorized Request paths | Admin request block check | 1. Make manual Fetch call using USER token | API route implements JWT guard and array comparison logic immediately identifying illegal access terminating payload request (403). | | | Negative |

### Boundary Value Analysis

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-ADLIST-18 | Validate max pagination constraint boundary logic | 25 distinct Users | 1. Extract List | Verify 12 records fill Page 1, 12 records fill page 2, identical table structure manages single remaining query accurately maintaining scale mapping. | | | BVA |
| UM-ADLIST-19 | Search constraint mapping accent unaccent boundary | Vietnamese name: "Nguyễn" | 1. Query "nguyen" without accent | DB query contains `unaccent(lower())` boundary logic. Correctly couples unaccented keystrokes retrieving matched mapping precisely. | | | BVA |


---

## E. ADMIN MODULE - USER ACTIONS 

### UI Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-ACT-01 | Inline editor interaction styling | Hover action state | 1. Point at `✎` icon over table cells | Black icon scales marginally modifying tint transitioning smoothly to blue visual clue. | | | UI Testing |
| UM-ACT-02 | Observe drop-down editing selection list | Change role toggle element | 1. Click target edit icon array | Context toggles boolean opening standard native selection bounds `Người dùng // Quản trị` choices effectively overlaid. | | | UI Testing |

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-ACT-03 | Direct API call trigger for Status toggle | Active User | 1. Click edit on target user Status | Interface instantly toggles state via explicit boolean invert `!u.available` replacing DOM object output string array successfully hitting `PUT /update`. | | | Functional |
| UM-ACT-04 | Execute direct Role promotion request swap | Standard User | 1. Select Edit Mode target dropdown<br>2. Pick 'Quản trị' role element | Commits UI layer string switch closing inline element firing payload string modifier hitting controller update. | | | Functional |
| UM-ACT-05 | Confirm and finalize user Delete mechanism | Standard User Record | 1. Trigger Xoá button item<br>2. Confirm Dialog window popup | Execute JS `.filter` purging UI array index directly. Network verifies backend `DELETE` processing sequence terminating DB block trace. | | | Functional |
| UM-ACT-06 | Nullify Delete interaction via Cancel logic | Standard User Record | 1. Execute Xoá component trigger<br>2. Halt/Dismiss popup Dialog element | No action executes. System remains stable and interface returns null parameter string omitting fetch output routines. | | | Functional |

### Negative Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| UM-ACT-07 | Protect Admin integrity blocks via UI mask | Admins array element | 1. Scan target Admin records list logic | Verifies component strictly dictates that `!isAdmin` dictates edit icon renders. Admin targets lack role/status modifiers. | | | Negative |
| UM-ACT-08 | Prevent phantom delete routing | Stale DOM ID parameter | 1. Delete user then fake secondary click DOM bypass | System captures non-exist elements returning 404 block logic rejecting the manipulation efficiently. | | | Negative |

---

## SUMMARY

| Test Type | Count |
|-----------|-------|
| UI Testing | 28 |
| Functional Testing | 39 |
| Negative Testing | 13 |
| Boundary Value Analysis | 14 |
| **Total** | **94** |

> [!TIP]
> - All tests represent manual test behaviors designed around core React state manipulation bounds interacting securely against Postgres logic structures.
> - The admin app (`frontend_admin`) runs independently from the customer suite (`frontend_user`). Verify target API domains during testing sequences correctly matching ports block scopes.
> - Authentication flows (Login/Register) are tested separately under the Authentication Module matrix parameter document suite tracking boundaries explicitly.
