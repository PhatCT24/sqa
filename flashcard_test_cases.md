# Flashcard Module - Test Cases

> [!NOTE]
> **Module:** Flashcard (frontend_user + backend)
> **Techniques:** UI Testing, Functional Testing, Negative Testing, Boundary Value Analysis
> **Total Test Cases:** 93
> **Tester:** _______________
> **Date:** _______________

---

## A. FLASHCARD DECK LIST PAGE (`/flashcards`)

### UI Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-LIST-01 | Verify page title display | Logged-in user, at least 1 deck exists | 1. Log in<br>2. Go to `/flashcards` | Displays title "Danh sách bộ thẻ ghi nhớ đã tạo" prominently and clearly. | | | UI Testing |
| FC-LIST-02 | Verify "Create word list" button display | Logged-in user | 1. Go to `/flashcards` | Displays "Tạo danh sách từ" container clearly, indicating an actionable area to add a new deck. | | | UI Testing |
| FC-LIST-03 | Verify hover effect on "Create word list" button | Logged-in user | 1. Go to `/flashcards`<br>2. Hover over "Tạo danh sách từ" container | Hover effect is visible (e.g., cursor changes to pointer, element shifts slightly or changes color indicating interactivity). | | | UI Testing |
| FC-LIST-04 | Verify deck card display | Logged-in user, at least 1 deck exists | 1. Go to `/flashcards` | Each deck card displays: title, description, and creation date in a clear and properly separated layout. | | | UI Testing |
| FC-LIST-05 | Verify hover effect on deck card | Logged-in user, at least 1 deck exists | 1. Go to `/flashcards`<br>2. Hover over a deck card | Hover effect is applied on the deck card smoothly, providing visual feedback. | | | UI Testing |
| FC-LIST-06 | Verify deck title truncation (max 2 lines) | Logged-in user, deck with a very long title exists | 1. Create a deck with title longer than 2 lines<br>2. Go to `/flashcards` | Title text is truncated gracefully using "..." without breaking the layout. | | | UI Testing |
| FC-LIST-07 | Verify deck description truncation (max 3 lines) | Logged-in user, deck with a very long description exists | 1. Create a deck with description longer than 3 lines<br>2. Go to `/flashcards` | Description text is truncated gracefully without breaking the layout. | | | UI Testing |
| FC-LIST-08 | Verify creation date formatting | Logged-in user, a deck exists | 1. Go to `/flashcards` | Creation date displays in clean Vietnamese format (e.g., formatVNDateTime). | | | UI Testing |
| FC-LIST-09 | Verify display when no deck exists | Logged-in user, no deck created | 1. Go to `/flashcards` | Displays message "Chưa có danh sách nào trong mục này." and still displays "Tạo danh sách từ" container. | | | UI Testing |
| FC-LIST-10 | Verify Pagination display | Logged-in user, more than 11 decks exist | 1. Go to `/flashcards` | Pagination controls (Previous, Next, and page numbers) display fully and interact correctly without overlapping elements. | | | UI Testing |

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-LIST-11 | Verify deck list loads successfully | Logged-in user, 3 decks exist | 1. Log in<br>2. Go to `/flashcards` | Exactly 3 decks display with title, description, created_at data from API | | | Functional |
| FC-LIST-12 | Verify clicking a deck card to view details | Logged-in user, a deck exists | 1. Go to `/flashcards`<br>2. Click on a deck card | Redirects to `/flashcards/{deck_id}?flashcard_deck_title={title}` | | | Functional |
| FC-LIST-13 | Verify opening create new deck modal | Logged-in user | 1. Go to `/flashcards`<br>2. Click on "Tạo danh sách từ" container | Create deck modal displays with a visible overlay, and the form is centered properly. | | | Functional |
| FC-LIST-14 | Verify closing modal via X button | User has create deck modal open | 1. Click "x" button on modal | Modal closes, returns to deck list page | | | Functional |
| FC-LIST-15 | Verify closing modal via click outside | User has create deck modal open | 1. Click on overlay area (outside modal content) | Modal closes. | | | Functional |
| FC-LIST-16 | Verify clicking inside modal content does not close modal | User has create deck modal open | 1. Click inside modal area (form) | Modal stays open, does not close. | | | Functional |
| FC-LIST-17 | Verify pagination - change page | Logged-in user, > 11 decks exist | 1. Go to `/flashcards`<br>2. Click next page button | Deck list updates, displays decks for the new page, API is called with mapped page. | | | Functional |
| FC-LIST-18 | Verify pagination - Previous button disabled on page 1 | Logged-in user | 1. Go to `/flashcards` (page 1) | Previous button (ChevronLeft) is disabled visually and functionally. | | | Functional |
| FC-LIST-19 | Verify pagination - Next button disabled on last page | User has exactly 1 page of decks | 1. Go to `/flashcards` | Next button (ChevronRight) is disabled visually and functionally. | | | Functional |

---

## B. CREATE NEW FLASHCARD DECK (AddFlashcardDeck)

### UI Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-CREATE-01 | Verify create deck form display | User has create deck modal open | 1. Click "Tạo danh sách từ" | Form elements (title, inputs, textarea, button) render properly without overlapping, and "Tiêu đề*" has an indicator for required field. | | | UI Testing |
| FC-CREATE-02 | Verify input and textarea styling | User has create deck modal open | 1. Observe input and textarea | Inputs and textareas are aligned correctly and clearly identifiable within the form container. | | | UI Testing |
| FC-CREATE-03 | Verify Save button styling | User has create deck modal open | 1. Observe "Lưu" button | The Save button is prominently visible and styled as a primary action button. | | | UI Testing |
| FC-CREATE-04 | Verify "Tiêu đề*" label has required indicator | User has modal open | 1. Observe label for Title input | Label displays "Tiêu đề*" (with * indicating a required field) clearly. | | | UI Testing |

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-CREATE-05 | Create deck successfully with full information | Title: "Từ vựng N3", Description: "Từ vựng tiếng Nhật N3" | 1. Open create deck modal<br>2. Enter Title<br>3. Enter Description<br>4. Click "Lưu" | Deck created successfully, page reloads and displays the new deck in the list | | | Functional |
| FC-CREATE-06 | Create deck successfully with title only (no description) | Title: "English Vocab" | 1. Open create deck modal<br>2. Enter Title<br>3. Leave Description empty<br>4. Click "Lưu" | Deck created successfully with empty description | | | Functional |
| FC-CREATE-07 | Verify form resets after successful deck creation | Title: "Test Deck" | 1. Create deck successfully<br>2. Reopen create deck modal | Title and description form fields are reset and empty | | | Functional |

### Negative Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-CREATE-08 | Create deck when title is empty | Title: "" (empty), Description: "Custom desc" | 1. Open create deck modal<br>2. Leave Title field empty<br>3. Enter Description<br>4. Click "Lưu" | Browser displays validation error indicating input is required, form does not submit | | | Negative |
| FC-CREATE-09 | Create deck when not logged in (token expired) | Token expired / no token | 1. Clear token cookie<br>2. Attempt to call create deck API | Redirected to login page (middleware blocks access) | | | Negative |
| FC-CREATE-10 | Create deck when server returns error | Title: "Test", Backend returns error | 1. Open create deck modal<br>2. Enter valid data<br>3. Click "Lưu" while backend is offline | Displays an alert showing the failure state properly without crashing the UI. | | | Negative |

### Boundary Value Analysis

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-CREATE-11 | Create deck with 1-character title | Title: "A" | 1. Enter Title: "A"<br>2. Click "Lưu" | Deck created successfully | | | BVA |
| FC-CREATE-12 | Create deck with 500-character title (max VARCHAR) | Title: 500 characters | 1. Enter a Title with exactly 500 characters<br>2. Click "Lưu" | Deck created successfully (respects DB limit: VARCHAR(500)) | | | BVA |
| FC-CREATE-13 | Create deck with 501-character title (exceeds max) | Title: 501 characters | 1. Enter a Title with exactly 501 characters<br>2. Click "Lưu" | System returns an error or truncates characters without bringing the application down. | | | BVA |
| FC-CREATE-14 | Create deck with empty description (empty string) | Title: "Test", Description: "" | 1. Enter Title<br>2. Leave Description empty<br>3. Click "Lưu" | Deck created successfully, description is properly handled. | | | BVA |

---

## C. FLASHCARD DETAIL PAGE (`/flashcards/[id]`)

### UI Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-DETAIL-01 | Verify deck title display | Logged-in user, deck has title | 1. Go to `/flashcards/{id}?flashcard_deck_title=Test` | Title "Test" displays prominently as the page header. | | | UI Testing |
| FC-DETAIL-02 | Verify "Add flashcard" button display | Logged-in user | 1. Go to deck detail page | "Thêm flashcard" button displays properly as a primary action. | | | UI Testing |
| FC-DETAIL-03 | Verify hover effect on "Add flashcard" button | Logged-in user | 1. Hover over "Thêm flashcard" button | Hover effect is visible, indicating interactivity. | | | UI Testing |
| FC-DETAIL-04 | Verify "Delete" button display | Logged-in user | 1. Go to deck detail page | "Xoá" button displays properly and identifies as a destructive action (e.g. distinct spacing or warning style). | | | UI Testing |
| FC-DETAIL-05 | Verify hover effect on "Delete" button | Logged-in user | 1. Hover over "Xoá" button | Hover effect is visible on the delete button. | | | UI Testing |
| FC-DETAIL-06 | Verify display of "Total words" and "Words learned" statistics | Deck has flashcards | 1. Go to deck detail page | Statistic boxes display side-by-side with values rendered clearly and prominently. | | | UI Testing |
| FC-DETAIL-07 | Verify hover effect on statistic box | Logged-in user | 1. Hover over a statistic box | The box slightly changes visually upon hovering for an interactive feel. | | | UI Testing |
| FC-DETAIL-08 | Verify flashcard card display | Deck has at least 1 flashcard | 1. Go to deck detail page | Each flashcard card displays its front side, answer, example, and creation date cohesively. | | | UI Testing |
| FC-DETAIL-09 | Verify hover effect on flashcard card | Deck has flashcard | 1. Hover over flashcard card | A hover effect is visible on the flashcard cards. | | | UI Testing |
| FC-DETAIL-10 | Verify display of "Flashcard Practice" and "Flashcard Review" buttons | Deck has at least 1 flashcard | 1. Go to deck detail page | Practice and Review buttons display appropriately side by side as secondary or related action buttons. | | | UI Testing |
| FC-DETAIL-11 | Verify practice/review buttons hidden when deck is empty | Deck has zero flashcards | 1. Go to empty deck detail page | Buttons "Luyện tập Flashcard" and "Ôn tập Flashcard" do not display. | | | UI Testing |
| FC-DETAIL-12 | Verify hover effect on "Practice" / "Review" buttons | Deck has flashcard | 1. Hover over the button | A clear hover effect appears on both buttons when interacting. | | | UI Testing |
| FC-DETAIL-13 | Verify loading state display | User navigates to detail page | 1. Go to `/flashcards/{id}` | Displays text "Đang tải dữ liệu..." cleanly while fetching data. | | | UI Testing |

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-DETAIL-14 | Verify flashcard list loads successfully | Deck has 5 flashcards | 1. Go to deck detail page | All 5 flashcard cards display with expected populated data | | | Functional |
| FC-DETAIL-15 | Verify total words statistics are correct | Deck has 15 flashcards, 6 are done | 1. Go to deck detail page | Total words = 15, Words learned = 6 | | | Functional |
| FC-DETAIL-16 | Verify deleting deck | Existing deck | 1. Go to deck detail page<br>2. Click "Xoá" button | Deck is deleted, redirects to `/flashcards`, deck is removed from the list | | | Functional |
| FC-DETAIL-17 | Verify opening add flashcard modal | User is on deck detail page | 1. Click "Thêm flashcard" button | AddFlashcards modal displays over the page content. | | | Functional |
| FC-DETAIL-18 | Verify closing add flashcard modal | AddFlashcards modal is open | 1. Click "X" button on modal | Modal closes correctly. | | | Functional |
| FC-DETAIL-19 | Verify clicking "Flashcard Practice" | Deck has flashcard | 1. Click "Luyện tập Flashcard" button | Redirects to `/flashcards/{id}/quiz` | | | Functional |
| FC-DETAIL-20 | Verify clicking "Flashcard Review" | Deck has flashcard | 1. Click "Ôn tập Flashcard" button | Redirects to `/flashcards/{id}/review` | | | Functional |
| FC-DETAIL-21 | Verify flashcard pagination (10 items/page) | Deck has 25 flashcards | 1. Go to deck detail page<br>2. Observe pagination | Page 1 displays 10 flashcards, page 2 displays 10, page 3 displays 5. Pagination logic calculates correct pages. | | | Functional |
| FC-DETAIL-22 | Verify display when deck has no flashcard | Empty deck (0 flashcards) | 1. Go to empty deck detail page | Displays message "Chưa có thẻ flashcard nào trong bộ này." | | | Functional |
| FC-DETAIL-23 | Verify flashcard creation date formatting | Flashcard has created_at | 1. Go to detail page of a deck with flashcard | Creation date displays in appropriate readable format. | | | Functional |

### Negative Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-DETAIL-24 | Access detail page of a non-existent deck | non-existent deck_id, e.g., 99999 | 1. Go to `/flashcards/99999?flashcard_deck_title=Test` | Displays empty state or error message, does not crash. | | | Negative |
| FC-DETAIL-25 | Access deck detail page with invalid ID | deck_id = "abc" | 1. Go to `/flashcards/abc?flashcard_deck_title=Test` | Does not crash, displays safe empty state or gracefully handles invalid id. | | | Negative |

---

## D. ADD FLASHCARD (AddFlashcards)

### UI Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-ADD-01 | Verify add flashcard modal display | User clicks "Thêm flashcard" | 1. Click "Thêm flashcard" button | Modal renders clearly containing the title, input for Front, textarea for Back, Save button, and a Close button. | | | UI Testing |
| FC-ADD-02 | Verify modal overlay styling | Modal is open | 1. Observe overlay | A dark/blurred overlay covers the background page, focusing attention on the modal. | | | UI Testing |
| FC-ADD-03 | Verify form alignment and layout | Modal is open | 1. Observe modal contents | Inputs are aligned, properly sized, and appropriately spaced inside the modal box. | | | UI Testing |
| FC-ADD-04 | Verify input active/focused state | Modal is open | 1. Click into "Mặt trước" input or "Mặt sau" | Fields get a visible focus outline or style indicating active state. | | | UI Testing |
| FC-ADD-05 | Verify hover effect on close X button | Modal is open | 1. Hover over "X" button | The close button shows interactive visual feedback when hovered. | | | UI Testing |
| FC-ADD-06 | Verify Save button styling and hover | Modal is open | 1. Hover over "Lưu" button | The Save button is discernible as the primary confirm action, and reacts properly on hover. | | | UI Testing |

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-ADD-07 | Add flashcard successfully | Front: "Apple", Back: "Quả táo" | 1. Open add flashcard modal<br>2. Enter front<br>3. Enter back<br>4. Click "Lưu" | Flashcard added successfully, modal closes. | | | Functional |
| FC-ADD-08 | Verify new flashcard appears at the top | Add a new flashcard | 1. Add new flashcard successfully | Newly created flashcard is prepended as the first card in the UI list. | | | Functional |
| FC-ADD-09 | Verify form resets after successful addition | Added flashcard successfully | 1. Add flashcard successfully<br>2. Reopen modal | Both front input and back textarea are empty and ready for a new entry. | | | Functional |

### Negative Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-ADD-10 | Add flashcard leaving front empty | Front: "" (empty), Back: "Đáp án" | 1. Open modal<br>2. Leave front empty<br>3. Enter back<br>4. Click "Lưu" | Displays standard browser warning or UI alert stating fields are required. | | | Negative |
| FC-ADD-11 | Add flashcard leaving back empty | Front: "Hello", Back: "" (empty) | 1. Open modal<br>2. Enter front<br>3. Leave back empty<br>4. Click "Lưu" | Displays warning or alert stating fields are required. | | | Negative |
| FC-ADD-12 | Add flashcard leaving both empty | Front: "", Back: "" | 1. Open modal<br>2. Leave both fields empty<br>3. Click "Lưu" | Displays warning or alert stating fields are required. | | | Negative |
| FC-ADD-13 | Add flashcard when 50 card limit/deck is reached | Deck already has 50 flashcards | 1. Open modal<br>2. Enter valid data<br>3. Click "Lưu" | Application blocks the creation and surfaces an appropriate error message to the user. | | | Negative |
| FC-ADD-14 | Add flashcard when server errors out | Backend offline | 1. Open modal<br>2. Enter valid data<br>3. Click "Lưu" while backend offline | Displays UI alert indicating failure appropriately without crashing. | | | Negative |

### Boundary Value Analysis

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-ADD-15 | Add flashcard when deck has 49 cards | Deck has 49 flashcards | 1. Add a new flashcard | Flashcard is added successfully (the 50th card) | | | BVA |
| FC-ADD-16 | Add flashcard when deck has 50 cards (at limit) | Deck already has 50 flashcards | 1. Add a new flashcard | Cannot add, blocked effectively due to limit. | | | BVA |
| FC-ADD-17 | Add flashcard with 1-character field | Front: "A", Back: "B" | 1. Enter front and back 1 char<br>2. Click "Lưu" | Flashcard is processed and added successfully. | | | BVA |
| FC-ADD-18 | Add flashcard with very long content | Front: 5000 characters, Back: 5000 characters | 1. Enter very long strings for front and back<br>2. Click "Lưu" | Flashcard processes successfully, text wraps correctly inside the detail list layout. | | | BVA |

---

## E. FLASHCARD REVIEW - FLIP CARD (`/flashcards/[id]/review`)

### UI Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-REV-01 | Verify flashcard review display | Deck has flashcard | 1. Go to `/flashcards/{id}/review` | The flashcard is central and clearly prominent, readable within the screen.  | | | UI Testing |
| FC-REV-02 | Verify controls display | Deck has flashcard | 1. Go to review page | 3 control buttons: Previous, Shuffle, Next are logically arranged below the card. | | | UI Testing |
| FC-REV-03 | Verify interactive hover on control buttons | Deck has flashcard | 1. Hover over control buttons | Buttons emphasize their interactivity when hovered. | | | UI Testing |
| FC-REV-04 | Verify counter display | Deck has 10 flashcards | 1. Go to review page | Counter displays (e.g., "Thẻ x / y") and is clear to read. | | | UI Testing |
| FC-REV-05 | Verify card flip visual animation | Deck has flashcard | 1. Click on the flashcard | Card flips smoothly revealing the back side content cohesively. | | | UI Testing |

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-REV-06 | Verify card flip reveals back side | Card is showing front side | 1. Click on the card | Front side hides, back side reveals | | | Functional |
| FC-REV-07 | Verify second card flip reveals front side | Card is showing back side | 1. Click on the card again | Back side hides, front side reveals again | | | Functional |
| FC-REV-08 | Verify Next button moves to next card | Currently at card 1/5 | 1. Click Next button | Card content changes to next flashcard, and the card resets to showing its front side. Counter updates. | | | Functional |
| FC-REV-09 | Verify Previous button moves to previous card | Currently at card 3/5 | 1. Click Previous button | Card content changes to previous flashcard, resets to front. Counter updates. | | | Functional |
| FC-REV-10 | Verify Next button at the last card | Currently at card 5/5 | 1. Click Next button | Counter and card wraps back to the beginning. | | | Functional |
| FC-REV-11 | Verify Previous button at the first card | Currently at card 1/5 | 1. Click Previous button | Counter and card wraps backwards to the end. | | | Functional |
| FC-REV-12 | Verify Shuffle functionality | Deck has 10 flashcards | 1. Note current card order<br>2. Click Shuffle button | Card order is randomized, counter resets to 1, and the current card resets to front. | | | Functional |

---

## F. FLASHCARD QUIZ (`/flashcards/[id]/quiz`)

### UI Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-QUIZ-01 | Verify quiz layout and title | Deck has 10 flashcards (pending/miss) | 1. Go to `/flashcards/{id}/quiz` | Page title clarifies the quiz count clearly. Elements are spaced appropriately. | | | UI Testing |
| FC-QUIZ-02 | Verify question/answers layout | Deck has flashcards | 1. Go to quiz page | Each question displays its front text, and answer buttons logically group together in a clear layout (e.g., 2x2 grid). | | | UI Testing |
| FC-QUIZ-03 | Verify answer options visual states | Quiz has loaded | 1. Hover/Click over unselected options | Interactive states (hover/focus) appear intuitively. | | | UI Testing |
| FC-QUIZ-04 | Verify styling for selected answer (before submit) | Quiz has loaded | 1. Click to select an answer | The chosen option visually distinguishes itself from unselected ones. | | | UI Testing |
| FC-QUIZ-05 | Verify styling for correct answer (after submit) | Selected correct answer, submitted | 1. Select correct answer<br>2. Click "Nộp bài" | Correct answer is easily distinguishable as successful (often via green accents). | | | UI Testing |
| FC-QUIZ-06 | Verify styling for incorrect answer (after submit) | Selected incorrect answer, submitted | 1. Select incorrect answer<br>2. Click "Nộp bài" | Incorrect answer is easily distinguishable as failed (often via red accents). | | | UI Testing |
| FC-QUIZ-07 | Verify "Submit" button presence and structure | Quiz not yet submitted | 1. Observe submit button | "Nộp bài" button is apparent, usually styled prominently at the end of the form. | | | UI Testing |
| FC-QUIZ-08 | Verify empty/loading state | API is fetching | 1. Go to quiz page | Displays a polite loading indicator or empty data message reliably. | | | UI Testing |

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-QUIZ-09 | Verify quiz only loads eligible flashcards | Deck has 20 flashcards: 10 done, 5 pending, 5 miss | 1. Go to quiz page | Only loads the 10 eligible flashcards ('pending' or 'miss'), filtering out 'done'. | | | Functional |
| FC-QUIZ-10 | Verify quiz loads max 20 questions | Deck has 30 pending flashcards | 1. Go to quiz page | Displays constrained to the backend's limit of 20 questions. | | | Functional |
| FC-QUIZ-11 | Verify answer selection | Quiz has loaded | 1. Click an answer for question 1 | The answer is marked as selected in the UI. | | | Functional |
| FC-QUIZ-12 | Verify answer reassignment | Selected answer A on question 1 | 1. Click to select answer B | The old answer is deselected, and answer B takes the selection marking. | | | Functional |
| FC-QUIZ-13 | Verify submit action computes result correctly | Selected answers for all questions | 1. Click "Nộp bài" | Submits action, shows visual feedback on score (Total correct out of Total). | | | Functional |
| FC-QUIZ-14 | Verify correct answer exposure after submit | Quiz submitted | 1. Observe questions | Every question now states the absolute correct answer for learning purposes. | | | Functional |
| FC-QUIZ-15 | Verify disabling edits after submit | Quiz submitted | 1. Try to change answers | User is prevented from altering options after final submission. | | | Functional |
| FC-QUIZ-16 | Verify network submission | Selected answers, submitted | 1. Click "Nộp bài" | Ensure the results correctly assemble corresponding correct and miss arrays for status updates. | | | Functional |
| FC-QUIZ-17 | Verify statuses are synced properly | Answered 3 correctly, 2 incorrectly | 1. Submit quiz | Expect backend to turn the 3 correctly answered ids to 'done', and the 2 incorrect to 'miss'. | | | Functional |

### Negative Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-QUIZ-18 | Submit quiz without any answers | Answered 0 questions | 1. Click "Nộp bài" immediately | Quiz submits without issue, registering 0 correct answers, and reveals all real answers safely. | | | Negative |
| FC-QUIZ-19 | Quiz handles exceptionally low flashcard count smoothly | Deck has exactly 1 flashcard | 1. Go to quiz page | Displays properly. It may only render 1 option if no dummy data exists, but the UI should not break. | | | Negative |
| FC-QUIZ-20 | Quiz dynamic options for 2 flashcards | Deck has exactly 2 flashcards | 1. Go to quiz page | Renders cleanly with subset of distractors. | | | Negative |
| FC-QUIZ-21 | Quiz dynamic options for 3 flashcards | Deck has exactly 3 flashcards | 1. Go to quiz page | Renders cleanly with subset of distractors. | | | Negative |

---

## G. AUTHENTICATION & AUTHORIZATION

### Functional Testing

| Test # | Testing Purpose | Entry Data | Testing Steps | Expected Result | Actual Result | Status | Notes |
|--------|----------------|------------|---------------|-----------------|---------------|--------|-------|
| FC-AUTH-01 | Access root module path unauthorized | No token | 1. Go to `/flashcards` | Redirected away accurately to login space by middleware. | | | Functional |
| FC-AUTH-02 | Access detail page unauthorized | No token | 1. Go to `/flashcards/1` | Enforced redirect to authentication screen. | | | Functional |
| FC-AUTH-03 | Access quiz path unauthorized | No token | 1. Go to `/flashcards/1/quiz` | Enforced redirect to authentication screen. | | | Functional |
| FC-AUTH-04 | Access review path unauthorized | No token | 1. Go to `/flashcards/1/review` | Enforced redirect to authentication screen. | | | Functional |
| FC-AUTH-05 | Navigation behaves correctly when authenticated | Logged-in user | 1. Click module link in app Header | Proceeds safely and effortlessly to the main flashcard list. | | | Functional |

---

## SUMMARY

| Test Type | Count |
|-----------|-------|
| UI Testing | 31 |
| Functional Testing | 39 |
| Negative Testing | 15 |
| Boundary Value Analysis | 8 |
| **Total** | **93** |

> [!TIP]
> - All test cases represent manual execution paths.
> - Since the module is not yet optimized to be responsive, tests should primarily be conducted on standard desktop screens.
> - Validate any error prompts or toasts via intentional negative flows to ensure system grace.
