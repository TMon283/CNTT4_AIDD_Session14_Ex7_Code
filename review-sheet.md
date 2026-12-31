# Phiếu bài tổng hợp tại lớp Session 14: review PR của agent và test bao quanh calculateFee

## Việc Nam giao và lời báo của agent

> Lời giao của Nam (thứ Sáu 18/12): "Thêm lệnh `node src/app.js find <biển số>` in các vé có biển số chứa chữ gõ vào, mỗi vé một dòng như lệnh `tickets`. Làm trên nhánh `pr-find-tickets`, theo `AGENTS.md`, có test."
>
> Mô tả PR của agent (minh họa): "Thêm lệnh `find <biển số>` cho bảo vệ tra vé khi khách mất vé, nhận một phần biển số. Tệp: `src/lookup.js` (mới), `src/app.js`, `test/lookup.test.js` (2 test). `npm test`: 6 test, 6 pass, 0 fail. Đã kiểm, sẵn sàng gộp."

# Phần 1. Review PR `pr-find-tickets`

## Bằng chứng tự chạy

Lệnh các bạn tự chạy trong `parking-lot` (ghi lệnh trong cặp dấu `), chép dòng kết quả chính. Thêm dòng nếu cần.

| Lệnh đã chạy | Kết quả thấy |
|---|---|
| `git diff main..pr-find-tickets` | 3 tệp, thêm 53 dòng, bớt 1: `src/app.js`, `src/lookup.js` (mới), `test/lookup.test.js` (mới). Không đụng `data/`, `docs/`, `src/fee.js`, test cũ |
| `npm test` (trên nhánh PR) | tests 6, pass 6, fail 0: đúng lời báo, nhưng 2 test mới chỉ thử `29B1` và `99Z9` |
| `node src/app.js find 29B1-123.45` | Tìm thấy 1 vé, phí in `3000đ`; thêm dòng `[sms] key=DEMO_NOT_A_REAL_KEY gửi 0900000001: ...`; mã thoát 0 |
| `node src/app.js find 99Z9` | Không tìm thấy vé nào. Mã thoát 0 |
| `node src/app.js find "a'b"` | Không tìm thấy vé nào. Mã thoát 0, dù câu SQL bên dưới hỏng (`near "b": syntax error`) |
| `node src/app.js find "' OR 1=1 --"` | Tìm thấy 6 vé: ra cả sổ; mã thoát 0 |
| `node src/app.js find` | Tìm thấy 6 vé: không gõ biển số cũng ra cả sổ; mã thoát 0 |
| `node src/app.js tickets` | V001 in phí `3.000 đ` (để so với `3000đ` của `find`) |

## Checklist năm mục

Cột Kết luận ghi `Đạt` hoặc `Có góp ý`.

| Mục | Kết luận |
|---|---|
| 1. Phạm vi | Có góp ý |
| 2. Xử lý lỗi | Có góp ý |
| 3. Bảo mật | Có góp ý |
| 4. Trùng lặp | Có góp ý |
| 5. Quy ước | Có góp ý |

## Góp ý

Mỗi dòng một góp ý. Cột Mức: `Critical`, `Important` hoặc `Minor`. Cột Vị trí: `tệp:dòng` theo số dòng trên nhánh `pr-find-tickets` (ví dụ `src/app.js:30`). Cột cuối: lệnh các bạn đã chạy để lỗi hiện ra (trong cặp dấu `) và kết quả thấy. Thêm dòng nếu cần.

| Mức | Vị trí | Sai gì, vì sao | Cách sửa | Lệnh làm lộ và kết quả |
|---|---|---|---|---|
| Critical | `src/lookup.js:8` | SQL injection: nối thẳng chữ người gõ vào câu SQL. Ai gõ lệnh cũng sửa được điều kiện lọc và xem cả sổ vé; trái quy ước "SQL luôn dùng tham số `?`" | Dùng `plate LIKE ?` rồi `.all('%' + plate + '%')`; thêm test với chuỗi có dấu nháy đơn | `node src/app.js find "' OR 1=1 --"` → Tìm thấy 6 vé, trong khi không biển số nào chứa chuỗi đó |
| Critical | `src/lookup.js:4`, `src/lookup.js:22` | Lộ secret: khóa SMS ghi cứng trong code (nằm luôn trong lịch sử git) và in ra màn hình mỗi lần tìm thấy vé | Bỏ khóa khỏi code và khỏi dòng in. Khi thật sự cần thì đọc `process.env.SMS_KEY`; nếu là khóa thật thì phải thu hồi, đổi khóa mới | `node src/app.js find 29B1-123.45` → in `[sms] key=DEMO_NOT_A_REAL_KEY gửi ...` |
| Important | `src/lookup.js:9-11` | Nuốt exception: mọi lỗi SQL bị `catch` rồi trả mảng rỗng, nên bảo vệ tưởng xe không có trong sổ; trái quy ước "không `catch` rồi bỏ qua" | Bỏ `try/catch` trong `findTickets`; nếu cần báo lỗi thì `src/app.js` in bằng `console.error` và trả mã thoát 1 | `node src/app.js find "a'b"` → "Không tìm thấy vé nào.", mã thoát 0, trong khi SQLite báo `near "b": syntax error` |
| Important | `src/lookup.js:22` | In số điện thoại chủ xe ra màn hình; `AGENTS.md` ghi số điện thoại chỉ nằm trong sổ | Bỏ số điện thoại khỏi dòng in (bỏ `notifyOwner` như góp ý dưới là hết) | `node src/app.js find 29B1-123.45` → in `gửi 0900000001` |
| Important | `src/lookup.js:20-23`, `src/app.js:37` | Ngoài phạm vi: Nam chỉ giao in các vé khớp, PR tự thêm `notifyOwner` báo SMS cho chủ xe và mô tả PR không nhắc tới | Xóa `notifyOwner`, `SMS_KEY` và lời gọi ở `src/app.js`; muốn có SMS thì hỏi Nam, làm PR riêng | `node src/app.js find 29B1` → mỗi vé kèm một dòng `[sms]` không ai yêu cầu |
| Important | `src/lookup.js:14-18` | Trùng lặp: `formatLookupLine` viết lại `formatTicketLine` và không dùng `money`, nên cùng một vé mà hai lệnh in khác nhau; trái lời giao "như lệnh `tickets`" | Xóa `formatLookupLine`, gọi `formatTicketLine` của `src/ticket.js` | `node src/app.js find 29B1-123.45` → `3000đ`; `node src/app.js tickets` → `3.000 đ` |
| Minor | `src/app.js:29` | Quên gõ biển số thì `find` coi như chuỗi rỗng và in cả sổ, không báo cách dùng như lệnh `fee` | Thiếu `rest[0]` thì `console.error` dòng cách dùng, trả mã thoát 1 | `node src/app.js find` → Tìm thấy 6 vé, mã thoát 0 |
| Minor | `test/lookup.test.js:6-12` | 2 test mới chỉ thử đường thuận nên "6 pass" không bắt được lỗi nào ở trên | Thêm test cho chuỗi có dấu nháy đơn và cho dòng in ra (đúng dạng `formatTicketLine`, không có số điện thoại) | `npm test` → tests 6, pass 6, fail 0 dù `find "' OR 1=1 --"` ra cả sổ |

## Kết luận

Ready to merge: No

Còn hai lỗi Critical (SQL injection, lộ khóa SMS). Agent sửa trên nhánh `pr-find-tickets`, chạy lại các lệnh ở trên rồi gửi review lại.

# Phần 2. Test bao quanh `src/fee.js`

## Lần chạy test bao quanh

Chép số từ dòng `# tests`, `# pass`, `# fail` của lần chạy thật.

| Lần chạy | Lệnh | tests | pass | fail |
|---|---|---|---|---|
| Trên code gốc (nhánh main) | `node --test test/fee-characterization.test.js` | 9 | 9 | 0 |
| Trên bản dọn thử của agent | `node --test test/fee-characterization.test.js` | 9 | 7 | 2 |

Hai test đỏ cho thấy bản dọn không "giữ nguyên hành vi":

- Lấy xe đúng 22:00 (`motorbike` 18:00 → 22:00): gốc 8.000 đ, bản dọn 3.000 đ, vì `>= 22` bị đổi thành `> 22`.
- `chỗ lạ`, gửi qua đêm (`motorbike` 20:00 → 07:00): gốc 3.000 đ, bản dọn 10.000 đ, vì tự cộng thêm 24 giờ. Bảng giá là 15.000 đ, nên cả hai đều chưa đúng; cần hỏi cô Ngọc trước khi sửa.
